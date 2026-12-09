import type { UserCommentEntry } from '$lib/requests/queries/users/userCommentsQuery.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { MovieHereticCommentsMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticCommentsMappedMock.ts';
import { MovieMatrixMappedMock } from '$mocks/data/summary/movies/matrix/MovieMatrixMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { EpisodeSiloMappedMock } from '$mocks/data/summary/episodes/silo/mapped/EpisodeSiloMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { findOwnReview } from './findOwnReview.ts';

const comment = assertDefined(
  MovieHereticCommentsMappedMock.at(0),
  'Expected a mocked comment',
);

const movieEntry: UserCommentEntry = {
  key: 'own-movie',
  activityType: 'reviews',
  comment: { ...comment, id: 1 },
  media: MovieMatrixMappedMock,
  type: 'movie',
};

const showEntry: UserCommentEntry = {
  key: 'own-show',
  activityType: 'reviews',
  comment: { ...comment, id: 2 },
  media: ShowSiloMappedMock,
  type: 'show',
};

const episodeEntry: UserCommentEntry = {
  key: 'own-episode',
  activityType: 'reviews',
  comment: { ...comment, id: 3 },
  media: ShowSiloMappedMock,
  episode: EpisodeSiloMappedMock,
  type: 'episode',
};

const entries = [movieEntry, showEntry, episodeEntry];

describe('util: findOwnReview', () => {
  it('should match a movie on the summary slug', () => {
    expect(
      findOwnReview({
        entries,
        slug: MovieMatrixMappedMock.slug,
        type: 'movie',
      })?.id,
    ).toBe(1);
  });

  it('should match a show on the summary slug', () => {
    expect(
      findOwnReview({ entries, slug: ShowSiloMappedMock.slug, type: 'show' })
        ?.id,
    ).toBe(2);
  });

  it('should match an episode on the episode id, not the show slug', () => {
    expect(
      findOwnReview({
        entries,
        slug: ShowSiloMappedMock.slug,
        type: 'episode',
        season: EpisodeSiloMappedMock.season,
        episode: EpisodeSiloMappedMock.number,
        id: EpisodeSiloMappedMock.id,
      })?.id,
    ).toBe(3);
  });

  it('should not match a movie slug against a show review', () => {
    expect(
      findOwnReview({ entries, slug: ShowSiloMappedMock.slug, type: 'movie' }),
    ).toBe(undefined);
  });

  it('should be undefined for an unreviewed item', () => {
    expect(
      findOwnReview({ entries, slug: 'nothing-reviewed', type: 'movie' }),
    ).toBe(undefined);
  });

  it('should be undefined for seasons, which activity cannot express', () => {
    expect(
      findOwnReview({
        entries,
        slug: ShowSiloMappedMock.slug,
        type: 'season',
        season: 1,
        id: 1,
        episodeCount: 10,
      }),
    ).toBe(undefined);
  });
});
