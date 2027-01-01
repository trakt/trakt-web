import type { LoreV2Chapter } from '$lib/requests/models/LoreV2.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { fireEvent, screen } from '@testing-library/svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import LoreStory from './LoreStory.svelte';

const CHAPTER: LoreV2Chapter = {
  key: 'chapter-0',
  title: 'The island',
  teaser: null,
  reveals: 'nothing',
  season: null,
  form: 'notes',
  entries: [
    {
      key: 'entry-0',
      title: 'The rock',
      text: 'Nothing grows on it.',
      inSource: null,
      when: null,
    },
  ],
  entryCount: 1,
  isLocked: false,
};

async function render(next?: LoreV2Chapter) {
  const onClose = vi.fn();
  const onNextChapter = vi.fn();
  const onComplete = vi.fn();

  renderComponent(LoreStory, {
    props: {
      chapter: CHAPTER,
      next,
      source: null,
      image: 'https://example.com/cover.jpg' as HttpsUrl,
      pictures: [],
      onNextChapter,
      onComplete,
      onAllChapters: vi.fn(),
      onClose,
    },
  });

  return {
    onClose,
    onNextChapter,
    onComplete,
    dialog: await screen.findByRole('dialog'),
  };
}

const press = (element: Element, key: string) =>
  fireEvent.keyDown(element, { key });

describe('LoreStory', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('dir');
  });

  it('should move between cards with the arrow keys', async () => {
    const { dialog } = await render();
    expect(screen.getByText('1 of 3')).toBeTruthy();

    await press(dialog, 'ArrowRight');
    expect(screen.getByText('Nothing grows on it.')).toBeTruthy();

    await press(dialog, 'ArrowLeft');
    expect(screen.getByText('1 of 3')).toBeTruthy();

    await press(dialog, 'ArrowLeft');
    expect(screen.getByText('1 of 3')).toBeTruthy();
  });

  it('should mirror the arrow keys right to left', async () => {
    document.documentElement.setAttribute('dir', 'rtl');
    const { dialog } = await render();

    await press(dialog, 'ArrowLeft');

    expect(screen.getByText('2 of 3')).toBeTruthy();
  });

  it('should go back from the left and on from the right', async () => {
    const { dialog } = await render();
    const tap = (zone: string) =>
      fireEvent.click(
        [...dialog.querySelectorAll(`[data-zone="${zone}"]`)].at(-1) as Element,
      );

    await tap('next');
    expect(screen.getByText('2 of 3')).toBeTruthy();

    await tap('previous');
    expect(screen.getByText('1 of 3')).toBeTruthy();
  });

  it('should report the last card once', async () => {
    const { dialog, onComplete } = await render();

    await press(dialog, 'ArrowRight');
    expect(onComplete).not.toHaveBeenCalled();

    await press(dialog, 'ArrowRight');
    await press(dialog, 'ArrowLeft');
    await press(dialog, 'ArrowRight');

    expect(onComplete).toHaveBeenCalledOnce();
  });

  it('should close only itself on Escape', async () => {
    const onWindowKeyDown = vi.fn();
    window.addEventListener('keydown', onWindowKeyDown);
    const { dialog, onClose } = await render();

    await press(dialog, 'Escape');

    expect(onClose).toHaveBeenCalledOnce();
    expect(onWindowKeyDown).not.toHaveBeenCalled();
    window.removeEventListener('keydown', onWindowKeyDown);
  });

  it('should count the entries on the first card without a teaser', async () => {
    await render();

    expect(screen.getByText('1 entry')).toBeTruthy();
  });

  it('should go on to the chapter named on the last card', async () => {
    const { dialog, onNextChapter } = await render({
      ...CHAPTER,
      key: 'chapter-1',
      title: 'The keeper',
    });

    await press(dialog, 'ArrowRight');
    await press(dialog, 'ArrowRight');
    await fireEvent.click(screen.getByRole('button', { name: 'Keep going' }));

    expect(onNextChapter).toHaveBeenCalledExactlyOnceWith('chapter-1');
  });

  it('should close after the last card', async () => {
    const { dialog, onClose } = await render();

    await press(dialog, 'ArrowRight');
    await press(dialog, 'ArrowRight');
    await press(dialog, 'ArrowRight');

    expect(onClose).toHaveBeenCalledOnce();
  });
});
