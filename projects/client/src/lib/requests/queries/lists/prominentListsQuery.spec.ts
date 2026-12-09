import { ProminentListsMappedMock } from '$mocks/data/lists/mapped/ProminentListsMappedMock.ts';
import { createTestBedInfiniteQuery } from '$test/beds/query/createTestBedInfiniteQuery.ts';
import { runQuery } from '$test/beds/query/runQuery.ts';
import { mapToEntries } from '$test/utils/mapToEntries.ts';
import { describe, expect, it } from 'vitest';
import { prominentListsQuery } from './prominentListsQuery.ts';

describe('prominentListsQuery', () => {
  it.each([
    { sort: 'popular', type: 'official' },
    { sort: 'trending', type: 'personal' },
    { sort: 'popular', type: 'personal' },
  ] as const)('should query $sort $type lists', async ({ sort, type }) => {
    const result = await runQuery({
      factory: () =>
        createTestBedInfiniteQuery(
          prominentListsQuery({ sort, type, limit: 30 }),
        ),
      mapper: mapToEntries,
    });

    expect(result).to.deep.equal(ProminentListsMappedMock);
  });
});
