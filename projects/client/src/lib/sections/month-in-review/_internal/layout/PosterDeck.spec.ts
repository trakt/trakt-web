import type { ReviewTitle } from '$lib/sections/review/models/ReviewTitle.ts';
import { render } from '@testing-library/svelte';
import { tick } from 'svelte';
import { afterEach, describe, expect, it } from 'vitest';
import PosterDeck from './PosterDeck.svelte';

const TITLE: ReviewTitle = {
  key: 'movie-1',
  id: 1,
  type: 'movie',
  slug: 'heretic-2024',
  title: 'Heretic',
  poster: 'https://example.com/heretic.jpg',
  cover: 'https://example.com/heretic-cover.jpg',
  plays: 3,
};

describe('component: PosterDeck', () => {
  const errors: unknown[] = [];
  const collect = (event: ErrorEvent) => {
    event.preventDefault();
    errors.push(event.error);
  };

  afterEach(() => {
    window.removeEventListener('error', collect);
    errors.length = 0;
  });

  it('should not throw when a poster finishes loading after the month switched', async () => {
    window.addEventListener('error', collect);

    const { container, rerender } = render(PosterDeck, {
      props: { titles: [TITLE], isLoading: false },
    });
    const image = container.querySelector('img');

    await rerender({ titles: [TITLE], isLoading: true });
    await tick();

    image?.dispatchEvent(new Event('load'));

    expect(image).not.toBeNull();
    expect(errors).toEqual([]);
  });
});
