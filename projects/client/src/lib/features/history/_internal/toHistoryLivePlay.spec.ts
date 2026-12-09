import type { NowPlayingItem } from '$lib/requests/models/NowPlayingItem.ts';
import { EpisodeSiloMappedMock } from '$mocks/data/summary/episodes/silo/mapped/EpisodeSiloMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { UserWatchingMappedMock } from '$mocks/data/users/mapped/UserWatchingMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { hasLivePlayEnded } from './hasLivePlayEnded.ts';
import { toHistoryLivePlay } from './toHistoryLivePlay.ts';

const episodePlaying: NowPlayingItem = {
  ...UserWatchingMappedMock,
  type: 'episode',
  show: ShowSiloMappedMock,
  media: EpisodeSiloMappedMock,
};

describe('util: toHistoryLivePlay', () => {
  it('should map a movie to a movie history entry', () => {
    const { entry, startedAt, expiresAt } = toHistoryLivePlay(
      UserWatchingMappedMock,
    );

    expect(entry.type).toBe('movie');
    expect(entry.type === 'movie' && entry.movie).toEqual(
      UserWatchingMappedMock.media,
    );
    expect(entry.watchedAt).toEqual(UserWatchingMappedMock.startedAt);
    expect(startedAt).toEqual(UserWatchingMappedMock.startedAt);
    expect(expiresAt).toEqual(UserWatchingMappedMock.expiresAt);
  });

  it('should map an episode with its show', () => {
    const { entry } = toHistoryLivePlay(episodePlaying);

    expect(entry.type).toBe('episode');
    expect(entry.type === 'episode' && entry.show).toEqual(ShowSiloMappedMock);
    expect(entry.type === 'episode' && entry.episode).toEqual(
      EpisodeSiloMappedMock,
    );
  });

  it('should give live entries a key that cannot clash with history', () => {
    expect(toHistoryLivePlay(episodePlaying).entry.key).toMatch(/^live-/);
  });
});

describe('util: hasLivePlayEnded', () => {
  const live = toHistoryLivePlay(UserWatchingMappedMock);

  it('should end when a play goes from a value to nothing', () => {
    expect(hasLivePlayEnded(live, null)).toBe(true);
    expect(hasLivePlayEnded(live, undefined)).toBe(true);
  });

  it('should not end while a play continues or starts', () => {
    expect(hasLivePlayEnded(live, live)).toBe(false);
    expect(hasLivePlayEnded(null, live)).toBe(false);
  });

  it('should not end when nothing was playing', () => {
    expect(hasLivePlayEnded(null, null)).toBe(false);
  });
});
