import { describe, expect, it } from 'vitest';
import { toHistoryCommentsHref } from './toHistoryCommentsHref.ts';

describe('util: toHistoryCommentsHref', () => {
  it('should open the comments drawer on the movie page', () => {
    const href = toHistoryCommentsHref({
      type: 'movie',
      movie: { slug: 'avengers-endgame-2019' },
    } as Parameters<typeof toHistoryCommentsHref>[0]);

    expect(href).toBe('/movies/avengers-endgame-2019?view=comments');
  });

  it('should open the episode drawer on the show page', () => {
    const href = toHistoryCommentsHref({
      type: 'episode',
      show: { slug: 'tulsa-king' },
      episode: { season: 1, number: 2 },
    } as Parameters<typeof toHistoryCommentsHref>[0]);

    expect(href).toBe('/shows/tulsa-king?view=episode&season=1&episode=2');
  });
});
