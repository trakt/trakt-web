import { ShareFriendsMappedMock } from '$mocks/data/shares/mapped/ShareFriendsMappedMock.ts';
import { server } from '$mocks/server.ts';
import { createTestBedInfiniteQuery } from '$test/beds/query/createTestBedInfiniteQuery.ts';
import { runQuery } from '$test/beds/query/runQuery.ts';
import { mapToEntries } from '$test/utils/mapToEntries.ts';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { shareFriendsQuery } from './shareFriendsQuery.ts';

describe('shareFriendsQuery', () => {
  it('should map the friends with their last share and unread count', async () => {
    const result = await runQuery({
      factory: () =>
        createTestBedInfiniteQuery(shareFriendsQuery({ limit: 100 })),
      mapper: mapToEntries,
    });

    expect(result).to.deep.equal(ShareFriendsMappedMock);
  });

  it('should be empty when nobody can receive shares', async () => {
    server.use(
      http.get('http://localhost/v3/shares/friends', () =>
        HttpResponse.json([]),
      ),
    );

    const result = await runQuery({
      factory: () =>
        createTestBedInfiniteQuery(shareFriendsQuery({ limit: 100 })),
      mapper: mapToEntries,
    });

    expect(result).to.deep.equal([]);
  });
});
