import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import { describe, expect, it } from 'vitest';
import type { CollectionSource } from './CollectionSource.ts';
import { rankCollections } from './rankCollections.ts';

const list = (id: number, likeCount = 0, count = 0) =>
  ({ id, likeCount, count }) as MediaListSummary;

const source = (
  title: string,
  lists: ReadonlyArray<MediaListSummary>,
): CollectionSource => ({
  title: { key: title, type: 'movie', slug: title, title },
  lists,
});

describe('util: rankCollections', () => {
  it('should rank lists by how many watched titles led to them', () => {
    const result = rankCollections(
      [
        source('A', [list(1), list(2)]),
        source('B', [list(2)]),
        source('C', [list(2), list(3)]),
      ],
      10,
    );

    expect(result.map(({ list }) => list.id)).toEqual([2, 1, 3]);
  });

  it('should break ties by the smaller list, then likes', () => {
    const result = rankCollections(
      [source('A', [list(1, 5, 10), list(2, 9, 10), list(3, 50, 20)])],
      10,
    );

    expect(result.map(({ list }) => list.id)).toEqual([2, 1, 3]);
  });

  it('should leave out chart-sized lists', () => {
    const result = rankCollections(
      [
        source('A', [list(1, 6386, 250), list(2, 882, 99), list(3, 178, 3)]),
        source('B', [list(1, 6386, 250)]),
      ],
      10,
    );

    expect(result.map(({ list }) => list.id)).toEqual([3]);
  });

  it('should keep the matched titles per list', () => {
    const [top] = rankCollections(
      [source('A', [list(1)]), source('B', [list(1)])],
      10,
    );

    expect(top?.titles).toEqual(['A', 'B']);
  });

  it('should not list a collection twice', () => {
    const result = rankCollections(
      [source('A', [list(1)]), source('B', [list(1)])],
      10,
    );

    expect(result).toHaveLength(1);
  });

  it('should cap the result at the limit', () => {
    const result = rankCollections(
      [source('A', [list(1), list(2), list(3)])],
      2,
    );

    expect(result).toHaveLength(2);
  });

  it('should return nothing when no title has lists', () => {
    expect(rankCollections([source('A', [])], 10)).toEqual([]);
  });
});
