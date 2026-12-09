import { useQueryClient } from '$lib/features/query/_internal/queryClientContext.ts';
import { ShowSiloPeopleMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloPeopleMappedMock.ts';
import { EpisodeSiloResponseMock } from '$mocks/data/summary/episodes/silo/response/EpisodeSiloResponseMock.ts';
import { ShowSiloSplitPeopleMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloSplitPeopleMappedMock.ts';
import { ShowSiloResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloResponseMock.ts';
import { createTestBedQuery } from '$test/beds/query/createTestBedQuery.ts';
import { runQuery } from '$test/beds/query/runQuery.ts';
import { describe, expect, it } from 'vitest';
import { showSeasonPeopleQuery } from './showSeasonPeopleQuery.ts';

describe('showSeasonPeopleQuery', () => {
  it('should query people for a season of Silo (2023)', async () => {
    const result = await runQuery({
      factory: () =>
        createTestBedQuery(
          showSeasonPeopleQuery({
            slug: ShowSiloResponseMock.ids.slug,
            season: EpisodeSiloResponseMock.season,
            guestStars: true,
          }),
        ),
      mapper: (response) => response?.data,
    });

    expect(result).to.deep.equal(ShowSiloSplitPeopleMappedMock);
  });

  it('should fetch split credits even when the old unsplit response is cached', async () => {
    const options = showSeasonPeopleQuery({
      slug: ShowSiloResponseMock.ids.slug,
      season: EpisodeSiloResponseMock.season,
      guestStars: true,
    });
    const result = await runQuery({
      factory: () => {
        useQueryClient().setQueryData(
          options.queryKey.slice(0, 4),
          ShowSiloPeopleMappedMock,
        );
        return createTestBedQuery(options);
      },
      mapper: (response) => response?.data,
    });
    expect(result).to.deep.equal(ShowSiloSplitPeopleMappedMock);
  });
  it('should request the full cast without guest stars by default', async () => {
    const params = {
      slug: ShowSiloResponseMock.ids.slug,
      season: EpisodeSiloResponseMock.season,
    };
    const result = await runQuery({
      factory: () => createTestBedQuery(showSeasonPeopleQuery(params)),
      mapper: (response) => response?.data,
    });
    expect(result).to.deep.equal(ShowSiloPeopleMappedMock);
    expect(showSeasonPeopleQuery(params).queryKey).not.toEqual(
      showSeasonPeopleQuery({ ...params, guestStars: true }).queryKey,
    );
  });

  describe('character portraits', () => {
    const params = {
      slug: ShowSiloResponseMock.ids.slug,
      season: EpisodeSiloResponseMock.season,
    };

    it('should not build portraits when the flag is off', async () => {
      const result = await runQuery({
        factory: () => createTestBedQuery(showSeasonPeopleQuery(params)),
        waitFor: (response) => response.isSuccess,
      });

      expect(JSON.stringify(result.data)).not.toContain('/portraits/');
    });

    it('should build season portraits for the cast when the flag is on', async () => {
      const result = await runQuery({
        factory: () =>
          createTestBedQuery(
            showSeasonPeopleQuery({ ...params, portraits: true }),
          ),
        waitFor: (response) => response.isSuccess,
      });

      expect(result.data?.cast.at(0)?.portrait?.url.thumb).toContain(
        `/portraits/show-${ShowSiloResponseMock.ids.trakt}-s${params.season}-`,
      );
    });
  });
});
