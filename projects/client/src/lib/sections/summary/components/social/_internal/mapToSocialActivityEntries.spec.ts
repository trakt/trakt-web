import { MediaSocialMappedMock } from '$mocks/data/summary/common/mapped/MediaSocialMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { mapToSocialActivityEntries } from './mapToSocialActivityEntries.ts';

describe('mapToSocialActivityEntries', () => {
  const [reviewer] = MediaSocialMappedMock;

  it('should list watched, watchlisted, rating and review in that order', () => {
    const entry = {
      ...reviewer,
      watchlisted: { listedAt: new Date('2026-06-02T10:00:00.000Z') },
    };

    expect(mapToSocialActivityEntries(entry).map((a) => a.type)).toEqual([
      'watch',
      'watchlist',
      'rating',
      'review',
    ]);
  });

  it('should keep that order when facts are missing', () => {
    const entry = {
      ...reviewer,
      watched: reviewer.watched
        ? { ...reviewer.watched, comment: undefined }
        : undefined,
      watchlisted: { listedAt: new Date('2026-06-02T10:00:00.000Z') },
    };

    expect(mapToSocialActivityEntries(entry).map((a) => a.type)).toEqual([
      'watch',
      'watchlist',
      'rating',
    ]);
  });
});
