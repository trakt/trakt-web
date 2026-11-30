import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { runQuery } from '$test/beds/query/runQuery.ts';
import { setAuthorization } from '$test/beds/store/renderStore.ts';
import { beforeEach, describe, expect, it } from 'vitest';
import { useWatchedShowIds } from './useWatchedShowIds.ts';

const SILO = {
  id: ShowSiloMappedMock.id,
  slug: ShowSiloMappedMock.slug,
  title: ShowSiloMappedMock.title,
  year: ShowSiloMappedMock.year ?? null,
  poster: null,
};

const SILO_SUMMARY_REQUEST = `GET /shows/${SILO.slug}`;

function settle(shows: Parameters<typeof useWatchedShowIds>[0]) {
  return runQuery({
    factory: () => useWatchedShowIds(shows),
    waitFor: (value) => value !== null,
  });
}

describe('store: useWatchedShowIds', () => {
  describe('when unauthorized', () => {
    beforeEach(() => {
      setAuthorization(false);
    });

    it('should settle on no watched shows without loading any show summary', async () => {
      let result: ReadonlySet<number> | null = null;
      const requests = await captureRequests(async () => {
        result = await settle([SILO]);
      });

      expect(result).toEqual(new Set());
      expect(requests).not.toContain(SILO_SUMMARY_REQUEST);
    });

    it('should settle at once for a lore without shows', async () => {
      expect(await settle([])).toEqual(new Set());
    });
  });

  describe('when authorized', () => {
    beforeEach(() => {
      setAuthorization(true);
    });

    it('should load the show summary and settle on the watched shows', async () => {
      let result: ReadonlySet<number> | null = null;
      const requests = await captureRequests(async () => {
        result = await settle([SILO]);
      });

      expect(result).toBeInstanceOf(Set);
      expect(requests).toContain(SILO_SUMMARY_REQUEST);
    });
  });
});
