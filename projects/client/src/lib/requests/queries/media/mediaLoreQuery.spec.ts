import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { MovieLoreVipMappedMock } from '$mocks/data/summary/movie-lore/mapped/MovieLoreVipMappedMock.ts';
import { MovieLoreVipResponseMock } from '$mocks/data/summary/movie-lore/response/MovieLoreVipResponseMock.ts';
import { ShowLoreVipMappedMock } from '$mocks/data/summary/show-lore/mapped/ShowLoreVipMappedMock.ts';
import { ShowLoreVipResponseMock } from '$mocks/data/summary/show-lore/response/ShowLoreVipResponseMock.ts';
import { server } from '$mocks/server.ts';
import { createTestBedQuery } from '$test/beds/query/createTestBedQuery.ts';
import { runQuery } from '$test/beds/query/runQuery.ts';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { mediaLoreQuery } from './mediaLoreQuery.ts';

const MOVIE_SLUG = 'dune-part-two-2024';
const SHOW_SLUG = 'blade-runner-2099';
const MOVIE_URL = `http://localhost/v3/movies/${MOVIE_SLUG}/lore`;
const SHOW_URL = `http://localhost/v3/shows/${SHOW_SLUG}/lore`;

function movieQuery(isVip = true) {
  return createTestBedQuery(
    mediaLoreQuery({ type: 'movie', slug: MOVIE_SLUG, isVip }),
  );
}

function showQuery(isVip = true) {
  return createTestBedQuery(
    mediaLoreQuery({ type: 'show', slug: SHOW_SLUG, isVip }),
  );
}

describe('mediaLoreQuery', () => {
  it('should query the lore of a movie', async () => {
    server.use(
      http.get(MOVIE_URL, () => HttpResponse.json(MovieLoreVipResponseMock)),
    );

    const result = await runQuery({
      factory: () => movieQuery(),
      mapper: (response) => response?.data,
    });

    expect(result).to.deep.equal(MovieLoreVipMappedMock);
  });

  it('should query the lore of a show', async () => {
    server.use(
      http.get(SHOW_URL, () => HttpResponse.json(ShowLoreVipResponseMock)),
    );

    const result = await runQuery({
      factory: () => showQuery(),
      mapper: (response) => response?.data,
    });

    expect(result).to.deep.equal(ShowLoreVipMappedMock);
  });

  it('should resolve to nothing for a movie without lore', async () => {
    server.use(
      http.get(MOVIE_URL, () =>
        HttpResponse.json({ error: 'movie_lore_not_found' }, { status: 404 }),
      ),
    );

    const result = await runQuery({
      factory: () => movieQuery(),
      mapper: (response) => response?.data,
      waitFor: (data) => data === null,
    });

    expect(result).toBeNull();
  });

  it('should resolve to nothing for a show without lore', async () => {
    server.use(
      http.get(SHOW_URL, () =>
        HttpResponse.json({ error: 'show_lore_not_found' }, { status: 404 }),
      ),
    );

    const result = await runQuery({
      factory: () => showQuery(),
      mapper: (response) => response?.data,
      waitFor: (data) => data === null,
    });

    expect(result).toBeNull();
  });

  it('should cache the VIP and the standard shapes apart', () => {
    const vip = mediaLoreQuery({
      type: 'movie',
      slug: MOVIE_SLUG,
      isVip: true,
    });
    const standard = mediaLoreQuery({
      type: 'movie',
      slug: MOVIE_SLUG,
      isVip: false,
    });

    expect(vip.queryKey).not.to.deep.equal(standard.queryKey);
  });

  it('should cache a movie and a show with the same slug apart', () => {
    const movie = mediaLoreQuery({
      type: 'movie',
      slug: MOVIE_SLUG,
      isVip: true,
    });
    const show = mediaLoreQuery({
      type: 'show',
      slug: MOVIE_SLUG,
      isVip: true,
    });

    expect(movie.queryKey).not.to.deep.equal(show.queryKey);
  });

  it('should refetch when the VIP status changes', () => {
    const { queryKey } = mediaLoreQuery({
      type: 'movie',
      slug: MOVIE_SLUG,
      isVip: true,
    });

    expect(queryKey).to.include(InvalidateAction.Vip.Updated);
  });
});
