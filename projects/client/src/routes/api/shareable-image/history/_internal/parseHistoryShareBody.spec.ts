import type { HistoryShareData } from '$lib/features/share/models/HistoryShareData.ts';
import { describe, expect, it } from 'vitest';
import { parseHistoryShareBody } from './parseHistoryShareBody.ts';

const data: HistoryShareData = {
  kind: 'movie',
  title: 'Avengers: Endgame',
  kickerParts: ['Movie', '2019'],
  dateLabel: 'Nov 21',
  watchedLabel: 'Watched',
  imageUrl: 'https://media.trakt.tv/movies/avengers/fanart.webp',
  imageKind: 'backdrop',
  stars: 4,
  review: 'Great.',
  note: null,
  ordinalLabel: '1st watch',
  user: {
    name: 'magnea',
    avatarUrl: 'https://media.trakt.tv/users/magnea/avatar.jpg',
    tier: 'vip',
  },
};

const toggles = {
  showRating: true,
  showReview: true,
  showDate: true,
  showRewatch: true,
  showNote: false,
};

const body = (override: Partial<HistoryShareData> = {}) =>
  JSON.stringify({ data: { ...data, ...override }, toggles });

describe('util: parseHistoryShareBody', () => {
  it('should accept a valid card', () => {
    expect(parseHistoryShareBody(body())?.data.title).toBe('Avengers: Endgame');
  });

  it('should reject a title over 200 characters', () => {
    expect(parseHistoryShareBody(body({ title: 'a'.repeat(201) }))).toBeNull();
  });

  it('should reject a review over 1000 characters', () => {
    expect(
      parseHistoryShareBody(body({ review: 'a'.repeat(1001) })),
    ).toBeNull();
  });

  it('should reject a note over 500 characters', () => {
    expect(parseHistoryShareBody(body({ note: 'a'.repeat(501) }))).toBeNull();
  });

  it.each([
    'https://evil.example.com/pic.jpg',
    'https://trakt.tv.evil.example.com/pic.jpg',
    'http://media.trakt.tv/pic.jpg',
    'http://169.254.169.254/latest/meta-data',
    'not a url',
  ])('should reject the image host %s', (imageUrl) => {
    expect(parseHistoryShareBody(body({ imageUrl }))).toBeNull();
  });

  it('should reject a foreign avatar host', () => {
    expect(
      parseHistoryShareBody(
        body({
          user: { ...data.user, avatarUrl: 'https://evil.example.com/a.png' },
        }),
      ),
    ).toBeNull();
  });

  it('should reject malformed json and missing toggles', () => {
    expect(parseHistoryShareBody('{')).toBeNull();
    expect(parseHistoryShareBody(JSON.stringify({ data }))).toBeNull();
  });
});
