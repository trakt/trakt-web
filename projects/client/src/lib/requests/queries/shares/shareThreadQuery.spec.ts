import { ShareThreadMappedMock } from '$mocks/data/shares/mapped/ShareThreadMappedMock.ts';
import {
  SHARE_FRIEND_WITH_SHARES_ID,
  SHARE_FRIEND_WITHOUT_SHARES_ID,
} from '$mocks/data/shares/response/ShareFriendsResponseMock.ts';
import { SHARE_FRIEND_CODE } from '$mocks/data/shares/response/ShareThreadResponseMock.ts';
import { server } from '$mocks/server.ts';
import { createTestBedInfiniteQuery } from '$test/beds/query/createTestBedInfiniteQuery.ts';
import { runQuery } from '$test/beds/query/runQuery.ts';
import { mapToEntries } from '$test/utils/mapToEntries.ts';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { shareThreadQuery } from './shareThreadQuery.ts';

const PAGINATION_PARAMS = { limit: 20 };

describe('shareThreadQuery', () => {
  it('should map both directions of the shares with a friend', async () => {
    const result = await runQuery({
      factory: () =>
        createTestBedInfiniteQuery(
          shareThreadQuery({
            friendId: SHARE_FRIEND_WITH_SHARES_ID,
            ...PAGINATION_PARAMS,
          }),
        ),
      mapper: mapToEntries,
    });

    expect(result).to.deep.equal(ShareThreadMappedMock);
  });

  it('should keep the share code of the friend', async () => {
    const result = await runQuery({
      factory: () =>
        createTestBedInfiniteQuery(
          shareThreadQuery({
            friendId: SHARE_FRIEND_WITH_SHARES_ID,
            ...PAGINATION_PARAMS,
          }),
        ),
      waitFor: (query) => Boolean(query.data),
    });

    expect(
      result.data?.pages.at(0)?.entries.map(({ shareCode }) => shareCode),
    ).to.satisfy((codes: string[]) =>
      codes.every((code) => code === SHARE_FRIEND_CODE),
    );
  });

  it('should be empty for a friend nothing was shared with', async () => {
    const result = await runQuery({
      factory: () =>
        createTestBedInfiniteQuery(
          shareThreadQuery({
            friendId: SHARE_FRIEND_WITHOUT_SHARES_ID,
            ...PAGINATION_PARAMS,
          }),
        ),
      mapper: mapToEntries,
    });

    expect(result).to.deep.equal([]);
  });

  it('should say the person is not a friend after they unfriend', async () => {
    server.use(
      http.get('http://localhost/v3/shares/friends/:userId', () =>
        HttpResponse.json({ error: 'not_friends' }, { status: 403 }),
      ),
    );

    const result = await runQuery({
      factory: () =>
        createTestBedInfiniteQuery(
          shareThreadQuery({
            friendId: SHARE_FRIEND_WITH_SHARES_ID,
            ...PAGINATION_PARAMS,
          }),
        ),
      waitFor: (query) => Boolean(query.data),
    });

    expect(result.data?.pages.at(0)?.entries).to.deep.equal([]);
  });
});
