import type { EpisodeActivityHistory } from '$lib/requests/queries/users/episodeActivityHistoryQuery.ts';
import type { HistoryEntry } from '$lib/sections/lists/stores/models/HistoryEntry.ts';
import { EpisodeActivityHistoryMappedMock } from '$mocks/data/users/mapped/EpisodeActivityHistoryMappedMock.ts';
import { MovieActivityHistoryMappedMock } from '$mocks/data/users/mapped/MovieActivityHistoryMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { groupHistoryDayPlays } from './groupHistoryDayPlays.ts';

const [baseEpisode] = EpisodeActivityHistoryMappedMock;
const [baseMovie] = MovieActivityHistoryMappedMock;

const episode = (
  key: string,
  showId: number,
  hour: number,
  number = 1,
): EpisodeActivityHistory => ({
  ...baseEpisode!,
  key,
  watchedAt: new Date(2026, 10, 23, hour, 0),
  show: { ...baseEpisode!.show, id: showId },
  episode: { ...baseEpisode!.episode, number },
});

const movie = (key: string, hour: number): HistoryEntry => ({
  ...baseMovie!,
  key,
  watchedAt: new Date(2026, 10, 23, hour, 0),
});

const keysOf = (items: ReturnType<typeof groupHistoryDayPlays>) =>
  items.map((item) => item.key);

describe('util: groupHistoryDayPlays', () => {
  it('should stack 2 or more episodes of the same show on the day', () => {
    const entries = [episode('a', 1, 22, 3), episode('b', 1, 21, 2)];

    const [item, ...rest] = groupHistoryDayPlays({ entries, isGrouped: true });

    expect(rest).toHaveLength(0);
    expect(item?.type).toBe('stack');
    expect(item?.type === 'stack' && item.entries.map((e) => e.key)).toEqual([
      'a',
      'b',
    ]);
    expect(item?.key).toMatch(/^stack-1-/);
  });

  it('should keep a single episode of a show flat', () => {
    const entries = [episode('a', 1, 22), episode('b', 2, 21)];

    const items = groupHistoryDayPlays({ entries, isGrouped: true });

    expect(items.map((item) => item.type)).toEqual(['play', 'play']);
  });

  it('should never stack movies', () => {
    const entries = [movie('m1', 22), movie('m2', 21)];

    const items = groupHistoryDayPlays({ entries, isGrouped: true });

    expect(items.map((item) => item.type)).toEqual(['play', 'play']);
  });

  it('should place the stack at the slot of the newest episode of its show', () => {
    const entries = [
      episode('a1', 1, 23),
      episode('b1', 2, 22),
      episode('a2', 1, 21),
      movie('m', 20),
      episode('b2', 2, 19),
    ];

    const items = groupHistoryDayPlays({ entries, isGrouped: true });

    expect(keysOf(items).length).toBe(3);
    expect(items.map((item) => item.type)).toEqual(['stack', 'stack', 'play']);
    expect(items.at(2)?.key).toBe('m');
  });

  it('should keep the order of everything that does not stack', () => {
    const entries = [
      movie('m1', 23),
      episode('a', 1, 22),
      movie('m2', 21),
      episode('b', 2, 20),
    ];

    const items = groupHistoryDayPlays({ entries, isGrouped: true });

    expect(keysOf(items)).toEqual(['m1', 'a', 'm2', 'b']);
  });

  it('should keep every play flat when grouping is off', () => {
    const entries = [episode('a', 1, 22), episode('b', 1, 21)];

    const items = groupHistoryDayPlays({ entries, isGrouped: false });

    expect(items.map((item) => item.type)).toEqual(['play', 'play']);
    expect(keysOf(items)).toEqual(['a', 'b']);
  });
});
