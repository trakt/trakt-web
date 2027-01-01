import type { LoreV2Story } from '$lib/requests/models/LoreV2.ts';
import type { MediaType } from '$lib/requests/models/MediaType.ts';
import type { MovieEntry } from '$lib/requests/models/MovieEntry.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { fireEvent, screen } from '@testing-library/svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import LoreFullStory from './LoreFullStory.svelte';

const toCard = (
  text: string,
  season: number | null = null,
): LoreV2Story['cards'][number] => ({
  key: text,
  reveals: text.startsWith('Story') ? 'story' : 'nothing',
  season,
  text,
  chapterKey: null,
  picture: null,
});

const MOVIE_CARDS = [toCard('Setup one'), toCard('Setup two'), toCard('Story')];
const SHOW_CARDS = [
  toCard('Setup'),
  toCard('Story of one', 1),
  toCard('Story of two', 2),
];

async function render({
  type = 'movie',
  cards = MOVIE_CARDS,
  cardCount = cards.length,
  hasWatched = false,
  finishedSeasons = [],
  isVip = true,
}: {
  type?: MediaType;
  cards?: LoreV2Story['cards'];
  cardCount?: number;
  hasWatched?: boolean;
  finishedSeasons?: number[];
  isVip?: boolean;
} = {}) {
  const onClose = vi.fn();
  const onComplete = vi.fn();
  const onReveal = vi.fn();

  const { container } = renderComponent(LoreFullStory, {
    props: {
      story: { cards, cardCount },
      chapters: [],
      onReadMore: vi.fn(),
      media: {
        title: 'The Keeper',
        type,
        cover: { url: { medium: 'https://example.com/cover.jpg' } },
      } as unknown as MovieEntry,
      watch: {
        type,
        hasWatched,
        finishedSeasons: new Set(finishedSeasons),
        lastSeason: 2,
      },
      isVip,
      onReveal,
      onComplete,
      onClose,
    },
  });
  const dialog = await screen.findByRole('dialog');
  const press = async (key: string, times = 1) => {
    for (let count = 0; count < times; count++) {
      await fireEvent.keyDown(dialog, { key });
    }
  };

  return { container, dialog, press, onClose, onComplete, onReveal };
}

describe('LoreFullStory', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('dir');
  });

  it('should stop before the story and go on when asked', async () => {
    const { dialog, press, onReveal, onComplete } = await render();

    await press('ArrowRight', 2);
    expect(screen.getByText('This is where the film begins')).toBeTruthy();
    expect(screen.queryByText('Story')).toBeNull();
    expect(onComplete).not.toHaveBeenCalled();

    await fireEvent.click(
      screen.getByRole('button', { name: /^Show it anyway/ }),
    );
    expect(screen.getByText('Story')).toBeTruthy();
    expect(onReveal).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(dialog);
  });

  it('should tell the whole story after watching', async () => {
    const { press, onComplete } = await render({ hasWatched: true });

    await press('ArrowRight', 5);

    expect(screen.getByText('The end')).toBeTruthy();
    expect(onComplete).toHaveBeenCalledOnce();

    await fireEvent.click(screen.getByRole('button', { name: 'Play again' }));
    expect(screen.getByText('Setup one')).toBeTruthy();
  });

  it('should follow the seasons somebody finished', async () => {
    const { press } = await render({
      type: 'show',
      cards: SHOW_CARDS,
      finishedSeasons: [1],
    });

    await press('ArrowRight');
    expect(screen.getByText('Story of one')).toBeTruthy();
    expect(screen.getByText('Season 1')).toBeTruthy();

    await press('ArrowRight');
    expect(screen.getByText("That's as far as you've watched")).toBeTruthy();
    expect(screen.queryByText('Story of two')).toBeNull();
  });

  it('should play a skipped season once the story is revealed', async () => {
    const { press } = await render({
      type: 'show',
      cards: SHOW_CARDS,
      finishedSeasons: [2],
    });

    await press('ArrowRight');
    await fireEvent.click(
      screen.getByRole('button', { name: /^Show it anyway/ }),
    );

    expect(screen.getByText('Story of one')).toBeTruthy();
  });

  it('should offer the rest to a free member', async () => {
    const { press } = await render({
      cards: [toCard('Setup one'), toCard('Setup two')],
      cardCount: 14,
      isVip: false,
    });

    await press('ArrowRight', 2);

    expect(screen.getByText('The story goes on')).toBeTruthy();
    expect(screen.getByText('12 more with VIP')).toBeTruthy();
  });

  it('should move on by itself once a card was read', async () => {
    const { container } = await render();

    await fireEvent.animationEnd(
      container.ownerDocument.querySelector(
        '.trakt-lore-story-progress i',
      ) as Element,
    );

    expect(screen.getByText('Setup two')).toBeTruthy();
  });

  it('should stay on a card that is held down', async () => {
    const { dialog } = await render();

    const next = dialog.querySelector('[data-zone="next"]') as Element;

    await fireEvent.pointerDown(next);
    await new Promise((done) => setTimeout(done, 350));
    await fireEvent.pointerUp(next);
    await fireEvent.click(next);

    expect(screen.getByText('Setup one')).toBeTruthy();
  });

  it('should keep the keyboard working when the pause button goes away', async () => {
    const { dialog, press } = await render({ hasWatched: true });
    await press('ArrowRight', 2);
    screen.getByRole('button', { name: 'Pause' }).focus();

    await press('ArrowRight');

    expect(screen.getByText('The end')).toBeTruthy();
    expect(document.activeElement).toBe(dialog);
  });

  it('should mirror taps and arrow keys right to left', async () => {
    document.documentElement.setAttribute('dir', 'rtl');
    const { press } = await render();

    await press('ArrowLeft');
    expect(screen.getByText('Setup two')).toBeTruthy();

    await press('ArrowRight');
    expect(screen.getByText('Setup one')).toBeTruthy();
  });

  it('should pause with the space bar and close with escape', async () => {
    const { press, onClose } = await render();
    expect(screen.getByRole('button', { name: 'Pause' })).toBeTruthy();

    await press(' ');
    expect(screen.getByRole('button', { name: 'Play' })).toBeTruthy();

    await press('Escape');
    expect(onClose).toHaveBeenCalledOnce();
  });
});
