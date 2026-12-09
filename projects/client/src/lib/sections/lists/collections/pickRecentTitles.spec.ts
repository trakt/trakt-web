import type { HistoryEntry } from '../stores/models/HistoryEntry.ts';
import { describe, expect, it } from 'vitest';
import { pickRecentTitles } from './pickRecentTitles.ts';

const movie = (slug: string, title: string) =>
  ({ type: 'movie', movie: { slug, title } }) as unknown as HistoryEntry;

const episode = (slug: string, title: string) =>
  ({ type: 'episode', show: { slug, title } }) as unknown as HistoryEntry;

describe('util: pickRecentTitles', () => {
  it('should keep the most recent order', () => {
    const result = pickRecentTitles(
      [movie('heretic', 'Heretic'), episode('silo', 'Silo')],
      8,
    );

    expect(result.map(({ title }) => title)).toEqual(['Heretic', 'Silo']);
  });

  it('should collapse episodes of the same show into one title', () => {
    const result = pickRecentTitles(
      [
        episode('silo', 'Silo'),
        episode('silo', 'Silo'),
        movie('heretic', 'Heretic'),
      ],
      8,
    );

    expect(result).toHaveLength(2);
    expect(result.at(0)).toMatchObject({ type: 'show', slug: 'silo' });
  });

  it('should cap the result at the limit', () => {
    const result = pickRecentTitles(
      [movie('a', 'A'), movie('b', 'B'), movie('c', 'C')],
      2,
    );

    expect(result.map(({ slug }) => slug)).toEqual(['a', 'b']);
  });

  it('should return nothing for an empty history', () => {
    expect(pickRecentTitles([], 8)).toEqual([]);
  });
});
