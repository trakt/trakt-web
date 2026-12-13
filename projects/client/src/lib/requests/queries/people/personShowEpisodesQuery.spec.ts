import { PersonFergusonSiloEpisodesMappedMock } from '$mocks/data/people/mapped/PersonFergusonSiloEpisodesMappedMock.ts';
import { PersonFergusonResponseMock } from '$mocks/data/people/response/PersonFergusonResponseMock.ts';
import { ShowSiloResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloResponseMock.ts';
import { createTestBedInfiniteQuery } from '$test/beds/query/createTestBedInfiniteQuery.ts';
import { runQuery } from '$test/beds/query/runQuery.ts';
import { mapToEntries } from '$test/utils/mapToEntries.ts';
import { describe, expect, it } from 'vitest';
import { personShowEpisodesQuery } from './personShowEpisodesQuery.ts';

describe('personShowEpisodesQuery', () => {
  it('should query the episodes a person is credited on in a show', async () => {
    const result = await runQuery({
      factory: () =>
        createTestBedInfiniteQuery(
          personShowEpisodesQuery({
            slug: PersonFergusonResponseMock.ids.slug,
            showSlug: ShowSiloResponseMock.ids.slug,
            limit: 100,
          }),
        ),
      mapper: mapToEntries,
    });

    expect(result).to.deep.equal(PersonFergusonSiloEpisodesMappedMock);
  });
});
