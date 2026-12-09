import { describe, expect, it } from 'vitest';
import { toFaveFacts } from './toFaveFacts.ts';

const labels = {
  favorited: 'Favorited',
  watched: 'Watched',
  yourRating: 'your rating',
};

describe('util: toFaveFacts', () => {
  it('should list every fact that exists, in reading order', () => {
    expect(
      toFaveFacts({
        favoritedOn: 'October 2, 2026',
        watchedOn: 'September 28, 2026',
        rating: '9/10',
        labels,
      }).map((fact) => fact.kind),
    ).to.deep.equal(['favorited', 'watched', 'rating']);
  });

  it('should leave out facts that are missing', () => {
    expect(
      toFaveFacts({
        favoritedOn: 'October 2, 2026',
        watchedOn: null,
        rating: null,
        labels,
      }),
    ).to.deep.equal([
      { kind: 'favorited', lead: 'Favorited', detail: 'October 2, 2026' },
    ]);
  });
});
