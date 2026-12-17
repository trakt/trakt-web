import type { UserCommentEntry } from '$lib/requests/queries/users/userCommentsQuery.ts';
import type { UserRatingEntry } from '$lib/requests/queries/users/userRatingsQuery.ts';
import { PersonalListsMappedMock } from '$mocks/data/users/mapped/PersonalListsMappedMock.ts';
import { YirDetailMappedMock } from '$mocks/data/users/mapped/YirDetailMappedMock.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { describe, expect, it } from 'vitest';
import { deriveYirActivityPreview } from './deriveYirActivityPreview.ts';

const YEAR = 2026;
const listMock = assertDefined(PersonalListsMappedMock.at(0), 'list mock');
const ratedMock = assertDefined(
  YirDetailMappedMock.topRated.movies.at(0),
  'rated mock',
);

const list = (name: string, createdAt: string) => ({
  ...listMock,
  key: name,
  name,
  createdAt: new Date(createdAt),
});

const rating = (key: string, ratedAt: string, value: number) =>
  ({
    key: `${key}-${ratedAt}`,
    type: 'movie',
    activityType: 'ratings',
    ratedAt: new Date(ratedAt),
    rating: value,
    movie: { ...ratedMock.entry, key },
  }) as UserRatingEntry;

const comment = (
  key: string,
  overrides: Partial<UserCommentEntry['comment']> = {},
) =>
  ({
    key,
    type: 'movie',
    activityType: 'reviews',
    media: ratedMock.entry,
    comment: {
      key,
      parentId: 0,
      createdAt: new Date('2026-05-01T12:00:00.000Z'),
      comment: 'Loved it',
      isSpoiler: false,
      isReview: false,
      likeCount: 0,
      ...overrides,
    },
  }) as UserCommentEntry;

const derive = (
  params: Partial<Parameters<typeof deriveYirActivityPreview>[0]> = {},
) =>
  deriveYirActivityPreview({
    ratings: [],
    comments: [],
    lists: [],
    year: YEAR,
    ...params,
  });

describe('util: deriveYirActivityPreview', () => {
  it('should show the latest rated titles of the year, one poster a title', () => {
    const { rated } = derive({
      ratings: [
        rating('spring', '2026-03-01T12:00:00.000Z', 6),
        rating('autumn', '2026-10-01T12:00:00.000Z', 9),
        rating('autumn', '2026-09-01T12:00:00.000Z', 4),
        rating('old', '2024-10-01T12:00:00.000Z', 10),
      ],
    });

    expect(rated.map((item) => [item.media.key, item.rating])).toEqual([
      ['autumn', 9],
      ['spring', 6],
    ]);
  });

  it('should only name lists created in the year, newest first', () => {
    const { lists } = derive({
      lists: [
        list('old', '2019-03-01T12:00:00.000Z'),
        list('spring', '2026-03-01T12:00:00.000Z'),
        list('autumn', '2026-10-01T12:00:00.000Z'),
      ],
    });

    expect(lists.map(({ name }) => name)).toEqual(['autumn', 'spring']);
  });

  it('should quote the latest comment of the year', () => {
    const { review } = derive({
      comments: [
        comment('spring', { createdAt: new Date('2026-03-01T12:00:00.000Z') }),
        comment('autumn', { createdAt: new Date('2026-10-01T12:00:00.000Z') }),
      ],
    });

    expect(review?.key).toBe('autumn');
  });

  it('should skip spoilers, replies and other years', () => {
    const { review } = derive({
      comments: [
        comment('spoiler', { isSpoiler: true }),
        comment('reply', { parentId: 12 }),
        comment('old', { createdAt: new Date('2024-05-01T12:00:00.000Z') }),
      ],
    });

    expect(review).toBeNull();
  });
});
