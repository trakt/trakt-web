import type { UserCommentEntry } from '$lib/requests/queries/users/userCommentsQuery.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { EpisodeSiloMappedMock } from '$mocks/data/summary/episodes/silo/mapped/EpisodeSiloMappedMock.ts';
import { MovieHereticCommentsMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticCommentsMappedMock.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { MovieMatrixMappedMock } from '$mocks/data/summary/movies/matrix/MovieMatrixMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { pickShareReview } from './pickShareReview.ts';

const base = assertDefined(
  MovieHereticCommentsMappedMock.at(0),
  'Expected a mocked comment',
);

type MovieEntryProps = {
  id: number;
  text?: string;
  isReview?: boolean;
  isSpoiler?: boolean;
  parentId?: number;
  createdAt?: string;
  media?: typeof MovieHereticMappedMock;
};

function toMovieEntry({
  id,
  text = 'short take',
  isReview = false,
  isSpoiler = false,
  parentId = 0,
  createdAt = '2024-01-01T00:00:00.000Z',
  media = MovieHereticMappedMock,
}: MovieEntryProps): UserCommentEntry {
  return {
    key: `comment-${id}`,
    activityType: 'reviews',
    comment: {
      ...base,
      id,
      parentId,
      comment: text,
      isReview,
      isSpoiler,
      createdAt: new Date(createdAt),
    },
    media,
    type: 'movie',
  };
}

const movie = { type: 'movie', id: MovieHereticMappedMock.id } as const;

describe('util: pickShareReview', () => {
  it('should use a short comment that is not flagged as a review', () => {
    expect(
      pickShareReview({ entries: [toMovieEntry({ id: 1 })], target: movie }),
    ).toEqual({ text: 'short take', isSpoiler: false });
  });

  it('should prefer a flagged review over a newer plain comment', () => {
    const entries = [
      toMovieEntry({ id: 1, text: 'newer', createdAt: '2024-05-01' }),
      toMovieEntry({ id: 2, text: 'the review', isReview: true }),
    ];

    expect(pickShareReview({ entries, target: movie })?.text).toBe(
      'the review',
    );
  });

  it('should take the newest when none is flagged', () => {
    const entries = [
      toMovieEntry({ id: 1, text: 'older' }),
      toMovieEntry({ id: 2, text: 'newer', createdAt: '2024-05-01' }),
    ];

    expect(pickShareReview({ entries, target: movie })?.text).toBe('newer');
  });

  it('should ignore replies to other comments', () => {
    const entries = [toMovieEntry({ id: 1, parentId: 99 })];

    expect(pickShareReview({ entries, target: movie })).toBeNull();
  });

  it('should ignore comments on other titles', () => {
    const entries = [toMovieEntry({ id: 1, media: MovieMatrixMappedMock })];

    expect(pickShareReview({ entries, target: movie })).toBeNull();
  });

  it('should report a spoiler so the card can start with it off', () => {
    const entries = [toMovieEntry({ id: 1, isSpoiler: true })];

    expect(pickShareReview({ entries, target: movie })?.isSpoiler).toBe(true);
  });

  it('should match an episode on the exact episode id', () => {
    const episodeEntry: UserCommentEntry = {
      key: 'comment-3',
      activityType: 'reviews',
      comment: { ...base, id: 3, parentId: 0, comment: 'on the episode' },
      media: ShowSiloMappedMock,
      episode: EpisodeSiloMappedMock,
      type: 'episode',
    };

    expect(
      pickShareReview({
        entries: [episodeEntry],
        target: { type: 'episode', id: EpisodeSiloMappedMock.id },
      })?.text,
    ).toBe('on the episode');

    expect(
      pickShareReview({
        entries: [episodeEntry],
        target: { type: 'episode', id: EpisodeSiloMappedMock.id + 1 },
      }),
    ).toBeNull();
  });
});
