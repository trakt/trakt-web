import { UserWatchingMappedMock } from '$mocks/data/users/mapped/UserWatchingMappedMock.ts';
import { time } from '$lib/utils/timing/time.ts';
import { describe, expect, it } from 'vitest';
import type { WatchedItem } from '../models/WatchedItem.ts';
import { toProfileWatchState } from './toProfileWatchState.ts';

const NOW = new Date('2026-11-18T20:00:00Z').getTime();

const item = (title: string): WatchedItem => ({
  type: 'movie',
  title,
  href: `/movies/${title}`,
});

const minutesAgo = (minutes: number) => new Date(NOW - time.minutes(minutes));

describe('util: toProfileWatchState', () => {
  it('should be live while something plays, whatever ended before', () => {
    const state = toProfileWatchState({
      nowPlaying: UserWatchingMappedMock,
      recent: [{ item: item('earlier'), at: minutesAgo(5) }],
      now: NOW,
    });

    expect(state).toMatchObject({
      kind: 'live',
      nowPlaying: UserWatchingMappedMock,
      item: { title: UserWatchingMappedMock.media.title },
    });
  });

  it('should show the last watched item within the hour after it ended', () => {
    const state = toProfileWatchState({
      nowPlaying: null,
      recent: [{ item: item('stopped'), at: minutesAgo(12) }],
      now: NOW,
    });

    expect(state).toEqual({
      kind: 'recent',
      item: item('stopped'),
      at: minutesAgo(12),
    });
  });

  it('should pick the latest end when several are known', () => {
    const state = toProfileWatchState({
      nowPlaying: null,
      recent: [
        { item: item('older'), at: minutesAgo(40) },
        { item: item('newer'), at: minutesAgo(3) },
      ],
      now: NOW,
    });

    expect(state).toMatchObject({ kind: 'recent', item: item('newer') });
  });

  it('should show nothing once the hour has passed', () => {
    const state = toProfileWatchState({
      nowPlaying: null,
      recent: [{ item: item('long ago'), at: minutesAgo(60) }],
      now: NOW,
    });

    expect(state).toEqual({ kind: 'none' });
  });

  it('should show nothing without a play or a known end', () => {
    expect(
      toProfileWatchState({ nowPlaying: null, recent: [], now: NOW }),
    ).toEqual({ kind: 'none' });
  });
});
