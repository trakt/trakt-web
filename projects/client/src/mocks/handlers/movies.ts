import { http, HttpResponse } from 'msw';

import { OfficialListsResponseMock } from '$mocks/data/lists/response/OfficialListsResponseMock.ts';
import { UserMovieListIdsResponseMock } from '$mocks/data/lists/response/UserMovieListIdsResponseMock.ts';
import { MovieHereticReleasesResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticReleasesResponseMock.ts';
import { MovieHereticReactionsSummaryResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticReactionsSummaryResponseMock.ts';
import { MovieHereticUserReactionsResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticUserReactionsResponseMock.ts';
import { MovieHereticCommentsResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticCommentsResponseMock.ts';
import { MovieHereticSentimentResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticSentimentResponseMock.ts';
import { MovieHereticSoundtrackResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticSoundtrackResponseMock.ts';
import { MovieHereticYouTubeSpecialResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticYouTubeSpecialResponseMock.ts';
import { MoviesAnticipatedResponseMock } from '../data/movies/response/MoviesAnticipatedResponseMock.ts';
import { MoviesPopularResponseMock } from '../data/movies/response/MoviesPopularResponseMock.ts';
import { MoviesTrendingResponseMock } from '../data/movies/response/MoviesTrendingResponseMock.ts';
import { MediaSocialResponseMock } from '../data/summary/common/response/MediaSocialResponseMock.ts';
import { HereticListsResponseMock } from '../data/summary/movies/heretic/response/HereticListsResponseMock.ts';
import { MovieHereticPeopleResponseMock } from '../data/summary/movies/heretic/response/MovieHereticPeopleResponseMock.ts';
import { MovieHereticRatingsResponseMock } from '../data/summary/movies/heretic/response/MovieHereticRatingsResponseMock.ts';
import { MovieHereticRelatedResponseMock } from '../data/summary/movies/heretic/response/MovieHereticRelatedResponseMock.ts';
import { MovieHereticResponseMock } from '../data/summary/movies/heretic/response/MovieHereticResponseMock.ts';
import { MovieHereticStatsResponseMock } from '../data/summary/movies/heretic/response/MovieHereticStatsResponseMock.ts';
import { MovieHereticTranslationsResponseMock } from '../data/summary/movies/heretic/response/MovieHereticTranslationsResponseMock.ts';
import { MovieHereticVideoResponseMock } from '../data/summary/movies/heretic/response/MovieHereticVideoResponseMock.ts';
import { MovieHereticWatchNowResponseMock } from '../data/summary/movies/heretic/response/MovieHereticWatchNowResponseMock.ts';
import { MovieStudiosResponseMock } from '../data/summary/movies/heretic/response/MovieStudiosResponseMock.ts';

function paginatedSocial(request: Request) {
  const { searchParams } = new URL(request.url);
  const page = Number(searchParams.get('page') ?? 1);
  const items = page > 1 ? [] : MediaSocialResponseMock;

  return HttpResponse.json(items, {
    headers: {
      'x-pagination-page': `${page}`,
      'x-pagination-page-count': '1',
      'x-pagination-item-count': `${MediaSocialResponseMock.length}`,
    },
  });
}

export const movies = [
  http.get(
    `http://localhost/movies/${MovieHereticResponseMock.ids.slug}`,
    () => {
      return HttpResponse.json(MovieHereticResponseMock);
    },
  ),
  http.get(
    `http://localhost/movies/${MovieHereticResponseMock.ids.slug}/translations`,
    ({ request }) => {
      const language = new URL(request.url).searchParams.get('language') ?? '';
      return HttpResponse.json(
        MovieHereticTranslationsResponseMock.get(language),
      );
    },
  ),
  http.get(
    `http://localhost/movies/${MovieHereticResponseMock.ids.slug}/ratings`,
    () => {
      return HttpResponse.json(MovieHereticRatingsResponseMock);
    },
  ),
  http.get(
    `http://localhost/movies/${MovieHereticResponseMock.ids.slug}/stats`,
    () => {
      return HttpResponse.json(MovieHereticStatsResponseMock);
    },
  ),
  http.get(
    `http://localhost/movies/${MovieHereticResponseMock.ids.slug}/social*`,
    ({ request }) => {
      return paginatedSocial(request);
    },
  ),
  http.get(
    `http://localhost/movies/${MovieHereticResponseMock.ids.slug}/studios`,
    () => {
      return HttpResponse.json(MovieStudiosResponseMock);
    },
  ),
  http.get(
    `http://localhost/movies/${MovieHereticResponseMock.ids.slug}/people`,
    () => {
      return HttpResponse.json(MovieHereticPeopleResponseMock);
    },
  ),
  http.get(
    `http://localhost/movies/${MovieHereticResponseMock.ids.slug}/watchnow/*`,
    () => {
      return HttpResponse.json(MovieHereticWatchNowResponseMock);
    },
  ),
  http.get(
    `http://localhost/movies/${MovieHereticResponseMock.ids.slug}/releases/*`,
    () => {
      return HttpResponse.json(MovieHereticReleasesResponseMock);
    },
  ),
  http.get('http://localhost/movies/trending*', () => {
    return HttpResponse.json(MoviesTrendingResponseMock);
  }),
  http.get(
    `http://localhost/movies/${MovieHereticResponseMock.ids.slug}/related*`,
    () => {
      return HttpResponse.json(MovieHereticRelatedResponseMock);
    },
  ),
  http.get('http://localhost/movies/popular*', () => {
    return HttpResponse.json(MoviesPopularResponseMock);
  }),
  http.get('http://localhost/movies/anticipated*', () => {
    return HttpResponse.json(MoviesAnticipatedResponseMock);
  }),
  http.get(
    `http://localhost/movies/${MovieHereticResponseMock.ids.slug}/lists/personal/popular*`,
    () => {
      return HttpResponse.json(HereticListsResponseMock);
    },
  ),
  http.get(
    `http://localhost/movies/${MovieHereticResponseMock.ids.slug}/lists/official/popular*`,
    () => {
      return HttpResponse.json(OfficialListsResponseMock);
    },
  ),
  http.get(
    `http://localhost/movies/${MovieHereticResponseMock.ids.slug}/comments/likes*`,
    () => {
      return HttpResponse.json(MovieHereticCommentsResponseMock);
    },
  ),
  http.get(
    `http://localhost/v3/media/movie/${MovieHereticResponseMock.ids.slug}/info/34/version/1`,
    () => new HttpResponse(null, { status: 404 }),
  ),
  http.get(
    `http://localhost/v3/media/movie/${MovieHereticResponseMock.ids.slug}/info/0/version/2`,
    () => {
      return HttpResponse.json(MovieHereticSentimentResponseMock);
    },
  ),
  http.get(
    `http://localhost/v3/media/movie/${MovieHereticResponseMock.ids.slug}/info/15/version/2`,
    () => {
      return HttpResponse.json(MovieHereticSoundtrackResponseMock);
    },
  ),
  http.get(
    `http://localhost/v3/media/movie/${MovieHereticResponseMock.ids.slug}/info/17/version/1`,
    () => {
      return HttpResponse.json(MovieHereticYouTubeSpecialResponseMock);
    },
  ),
  http.get(
    `http://localhost/movies/${MovieHereticResponseMock.ids.slug}/videos`,
    () => {
      return HttpResponse.json(MovieHereticVideoResponseMock);
    },
  ),
  http.get(
    `http://localhost/v3/movies/${MovieHereticResponseMock.ids.slug}/me/lists`,
    () => {
      return HttpResponse.json(UserMovieListIdsResponseMock);
    },
  ),
  http.get(
    `http://localhost/v3/movies/${MovieHereticResponseMock.ids.slug}/reactions/summary`,
    () => {
      return HttpResponse.json(MovieHereticReactionsSummaryResponseMock);
    },
  ),
  http.get(
    `http://localhost/v3/users/me/movie/${MovieHereticResponseMock.ids.trakt}`,
    () => {
      return HttpResponse.json(MovieHereticUserReactionsResponseMock);
    },
  ),
];
