import type { MediaSocial } from '$lib/requests/models/MediaSocial.ts';
import { UserProfileHarryMappedMock } from '$mocks/data/users/mapped/UserProfileHarryMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toSocialLineEntries } from './toSocialLineEntries.ts';

const entry = {
  key: 'harry',
  user: UserProfileHarryMappedMock,
  watched: { plays: 1, rating: { rating: 8 }, comment: { id: 1 } },
  watchlisted: { listedAt: new Date() },
} as MediaSocial;

const typesOf = (params: Parameters<typeof toSocialLineEntries>[0]) =>
  toSocialLineEntries(params).map(({ type }) => type);

describe('util: toSocialLineEntries', () => {
  it('should keep every activity when nothing was shared', () => {
    expect(typesOf({ entry, isShared: false })).toEqual([
      'watch',
      'watchlist',
      'rating',
      'review',
    ]);
  });

  it('should put the share in place of watched and watchlisted', () => {
    expect(typesOf({ entry, isShared: true })).toEqual([
      'shared',
      'rating',
      'review',
    ]);
  });

  it('should still say it was shared by someone without activity', () => {
    expect(typesOf({ entry: null, isShared: true })).toEqual(['shared']);
  });
});
