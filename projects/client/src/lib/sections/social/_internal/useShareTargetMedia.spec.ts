import type { ShareTarget } from '$lib/requests/models/ShareTarget.ts';
import { ShowSiloSeasonEpisodesResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloSeasonEpisodesResponseMock.ts';
import { ShowSiloResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloResponseMock.ts';
import { server } from '$mocks/server.ts';
import { runQuery } from '$test/beds/query/runQuery.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useShareTargetMedia } from './useShareTargetMedia.ts';

const silo = {
  id: ShowSiloResponseMock.ids.trakt,
  slug: ShowSiloResponseMock.ids.slug,
  title: ShowSiloResponseMock.title,
};

const mediaOf = (target: ShareTarget) =>
  runQuery({
    factory: () => useShareTargetMedia(target),
    waitFor: (media) => media != null,
  });

describe('store: useShareTargetMedia', () => {
  beforeEach(() => {
    setAuthorization(true);
  });

  it('should use the id of a shared movie as is', async () => {
    expect(
      await mediaOf({
        type: 'movie',
        id: 1,
        slug: 'a-movie',
        title: 'A movie',
        year: 2024,
      }),
    ).toEqual({ type: 'movie', media: { id: 1 } });
  });

  it('should look up how many episodes a started show has', async () => {
    expect(await mediaOf({ type: 'show', year: 2023, ...silo })).toMatchObject({
      type: 'show',
      media: { id: silo.id, episode: { count: 15 } },
    });
  });

  it('should look up the aired episodes of a season', async () => {
    expect(
      await mediaOf({ type: 'season', show: silo, number: 2 }),
    ).toMatchObject({
      type: 'season',
      media: { number: 2, episodes: { aired: 10 } },
      show: { id: silo.id },
    });
  });

  it('should look up the id of an episode', async () => {
    expect(
      await mediaOf({
        type: 'episode',
        show: silo,
        season: 1,
        number: 2,
        title: null,
      }),
    ).toMatchObject({
      type: 'episode',
      media: { id: ShowSiloSeasonEpisodesResponseMock.at(1)?.ids.trakt },
      show: { id: silo.id },
    });
  });

  it('should not request a show you never started', async () => {
    const requested = vi.fn(() => HttpResponse.json({}));
    server.use(http.get('http://localhost/shows/never-started', requested));

    const media = await runQuery({
      waitFor: () => true,
      factory: () =>
        useShareTargetMedia({
          type: 'show',
          id: 404,
          slug: 'never-started',
          title: 'Never started',
          year: 2024,
        }),
    });

    expect(media).toBeNull();
    expect(requested).not.toHaveBeenCalled();
  });

  it.each([
    { type: 'person', id: 1, slug: 'a-person', name: 'A person' },
    {
      type: 'list',
      id: 1,
      slug: 'a-list',
      ownerSlug: null,
      name: 'A list',
    },
  ] satisfies ShareTarget[])(
    'should have nothing to watch on a $type',
    async (target) => {
      expect(
        await runQuery({
          factory: () => useShareTargetMedia(target),
          waitFor: () => true,
        }),
      ).toBeNull();
    },
  );
});
