import { createTestBedInfiniteQuery } from '$test/beds/query/createTestBedInfiniteQuery.ts';
import { runQuery } from '$test/beds/query/runQuery.ts';
import { mapToEntries } from '$test/utils/mapToEntries.ts';
import { HistoryNotesMappedMock } from '$mocks/data/users/mapped/HistoryNotesMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { historyNotesQuery } from './historyNotesQuery.ts';

describe('historyNotesQuery', () => {
  it('should map notes attached to history plays', async () => {
    const result = await runQuery({
      factory: () =>
        createTestBedInfiniteQuery(historyNotesQuery({ limit: 100 })),
      mapper: mapToEntries,
    });

    expect(result).to.deep.equal(HistoryNotesMappedMock);
  });
});
