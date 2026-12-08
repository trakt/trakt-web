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

  it('should map the opinion of the sharer on every direction', async () => {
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
    const entries = result.data?.pages.flatMap((page) => page.entries) ?? [];

    expect(
      entries.find(({ key }) => key === 'received-movie-285613')?.opinion,
    ).to.deep.equal({
      watched: true,
      watchlisted: false,
      rating: 8,
      reaction: null,
      note: null,
    });
    expect(
      entries.find(({ key }) => key === 'sent-movie-16662')?.opinion?.note,
    ).to.deep.equal({
      text: 'The ending changes everything.',
      spoiler: true,
    });
  });

  it('should have no opinion when the payload carries none', async () => {
    server.use(
      http.get('http://localhost/v3/shares/friends/:userId', () =>
        HttpResponse.json({
          friend: { share_code: SHARE_FRIEND_CODE },
          items: [
            {
              direction: 'sent',
              sent_at: '2024-12-02T20:10:00.000Z',
              opened_at: null,
              type: 'show',
              show: {
                title: 'Breaking Bad',
                year: 2008,
                ids: { trakt: 1388, slug: 'breaking-bad' },
              },
            },
          ],
        }),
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
    const entries = result.data?.pages.flatMap((page) => page.entries) ?? [];

    expect(entries.map(({ opinion }) => opinion)).to.deep.equal([null]);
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
