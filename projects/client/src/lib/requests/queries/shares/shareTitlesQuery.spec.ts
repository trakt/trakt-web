import { ShareTitlesMappedMock } from '$mocks/data/shares/mapped/ShareTitlesMappedMock.ts';
import { server } from '$mocks/server.ts';
import { createTestBedInfiniteQuery } from '$test/beds/query/createTestBedInfiniteQuery.ts';
import { runQuery } from '$test/beds/query/runQuery.ts';
import { mapToEntries } from '$test/utils/mapToEntries.ts';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { shareTitlesQuery } from './shareTitlesQuery.ts';

describe('shareTitlesQuery', () => {
  it('should map one entry per shared title with the friends on both sides', async () => {
    const result = await runQuery({
      factory: () =>
        createTestBedInfiniteQuery(shareTitlesQuery({ limit: 20 })),
      mapper: mapToEntries,
    });

    expect(result).to.deep.equal(ShareTitlesMappedMock);
  });

  it('should be empty when nothing was shared', async () => {
    server.use(
      http.get('http://localhost/v3/shares/titles', () =>
        HttpResponse.json([]),
      ),
    );

    const result = await runQuery({
      factory: () =>
        createTestBedInfiniteQuery(shareTitlesQuery({ limit: 20 })),
      mapper: mapToEntries,
    });

    expect(result).to.deep.equal([]);
  });
});
