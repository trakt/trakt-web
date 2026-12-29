import { describe, expect, it } from 'vitest';
import { toWatchlistMedia } from './toWatchlistMedia.ts';

const show = { id: 7, slug: 'severance', title: 'Severance' };

describe('toWatchlistMedia', () => {
  it('should list a season or an episode as its show', () => {
    const listed = { type: 'show', media: { id: 7 } };

    expect(toWatchlistMedia({ type: 'season', show, number: 2 })).toEqual(
      listed,
    );
    expect(
      toWatchlistMedia({
        type: 'episode',
        show,
        season: 1,
        number: 1,
        title: null,
      }),
    ).toEqual(listed);
  });

  it('should have nothing to list for a person', () => {
    expect(
      toWatchlistMedia({ type: 'person', id: 1, slug: 'pugh', name: null }),
    ).toBeNull();
  });
});
