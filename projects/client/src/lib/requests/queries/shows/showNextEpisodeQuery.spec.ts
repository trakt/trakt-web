import { EpisodeSiloMappedMock } from '$mocks/data/summary/episodes/silo/mapped/EpisodeSiloMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';
import { createTestBedQuery } from '$test/beds/query/createTestBedQuery.ts';
import { runQuery } from '$test/beds/query/runQuery.ts';
import { describe, expect, it } from 'vitest';
import { showNextEpisodeQuery } from './showNextEpisodeQuery.ts';

describe('showNextEpisodeQuery', () => {
  it('should query the next episode for Silo (2023)', async () => {
    const result = await runQuery({
      factory: () =>
        createTestBedQuery(
          showNextEpisodeQuery({ slug: ShowSiloMappedMock.slug }),
        ),
      mapper: (response) => response?.data,
    });

    expect(result).to.deep.equal(EpisodeSiloMappedMock);
  });

  it('should resolve to null when the show has no scheduled episode', async () => {
    const result = await runQuery({
      factory: () =>
        createTestBedQuery(showNextEpisodeQuery({ slug: 'no-next-episode' })),
      mapper: (response) =>
        response?.isSuccess ? { data: response.data ?? null } : null,
    });

    expect(result).to.deep.equal({ data: null });
  });
});
