import type { MediaCredit } from '$lib/requests/models/MediaCredits.ts';
import { MovieHereticResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticResponseMock.ts';
import { ShowSiloResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloResponseMock.ts';
import { server } from '$mocks/server.ts';
import { renderStore, setAuthorization } from '$test/beds/store/renderStore.ts';
import { valueObservable } from '$test/beds/store/valueObservable.ts';
import type {
  PeopleMovieCreditsResponse,
  PeopleShowCreditsResponse,
} from '@trakt/api';
import { http, HttpResponse } from 'msw';
import { filter, firstValueFrom } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useHistoryCreditsList } from './useHistoryCreditsList.ts';

const SLUG = 'credits-person';

const hereticCast = {
  character: 'Cameo',
  characters: ['Cameo'],
  movie: MovieHereticResponseMock,
};

const hereticCrew = (job: string) => ({
  job,
  jobs: [job],
  movie: MovieHereticResponseMock,
});

const siloCrew = (job: string) => ({
  job,
  jobs: [job],
  show: ShowSiloResponseMock,
});

function mockCredits({
  movies = {},
  shows = {},
}: {
  movies?: PeopleMovieCreditsResponse;
  shows?: PeopleShowCreditsResponse;
}) {
  server.use(
    http.get(`http://localhost/people/${SLUG}/movies`, () =>
      HttpResponse.json(movies),
    ),
    http.get(`http://localhost/people/${SLUG}/shows`, () =>
      HttpResponse.json(shows),
    ),
  );
}

async function renderRoles() {
  const { list } = await renderStore(() =>
    useHistoryCreditsList({
      slug$: valueObservable(SLUG),
      filter$: valueObservable({}),
      mode$: valueObservable('media'),
    }),
  );

  const credits = await firstValueFrom(
    list.pipe(filter((entries) => entries.length > 0)),
  );

  return credits.map(toRole);
}

function toRole(credit: MediaCredit) {
  return credit.type === 'cast' ? credit.character : credit.job;
}

describe('useHistoryCreditsList', () => {
  beforeEach(() => {
    setAuthorization(true);
  });

  afterEach(() => {
    server.resetHandlers();
  });

  it('should prefer directing over writing and acting', async () => {
    mockCredits({
      movies: {
        cast: [hereticCast],
        crew: {
          writing: [hereticCrew('Writer')],
          directing: [hereticCrew('Director')],
        },
      },
    });

    expect(await renderRoles()).toEqual(['Director']);
  });

  it('should prefer writing over acting', async () => {
    mockCredits({
      movies: {
        cast: [hereticCast],
        crew: { writing: [hereticCrew('Writer')] },
      },
    });

    expect(await renderRoles()).toEqual(['Writer']);
  });

  it('should prefer acting over other crew jobs', async () => {
    mockCredits({
      movies: {
        cast: [hereticCast],
        crew: { production: [hereticCrew('Producer')] },
      },
    });

    expect(await renderRoles()).toEqual(['Cameo']);
  });

  it('should prefer created by over directing', async () => {
    mockCredits({
      shows: {
        crew: {
          directing: [siloCrew('Director')],
          'created by': [siloCrew('Creator')],
        },
      },
    });

    expect(await renderRoles()).toEqual(['Creator']);
  });
});
