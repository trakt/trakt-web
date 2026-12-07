import { http, HttpResponse } from 'msw';
import { RecommendedByItemsResponseMock } from '../data/shares/response/RecommendedByItemsResponseMock.ts';
import { RecommendedByResponseMock } from '../data/shares/response/RecommendedByResponseMock.ts';
import {
  SHARE_FRIEND_WITH_SHARES_ID,
  SHARE_FRIEND_WITHOUT_SHARES_ID,
  ShareFriendsResponseMock,
} from '../data/shares/response/ShareFriendsResponseMock.ts';
import { ShareTitlesResponseMock } from '../data/shares/response/ShareTitlesResponseMock.ts';
import {
  SHARE_FRIEND_CODE,
  ShareThreadResponseMock,
} from '../data/shares/response/ShareThreadResponseMock.ts';

const PAGINATION_HEADERS = {
  'x-pagination-page': '1',
  'x-pagination-page-count': '1',
};

export const shares = [
  http.get('http://localhost/v3/shares/recommended', () =>
    HttpResponse.json(RecommendedByResponseMock),
  ),
  http.post('http://localhost/v3/shares/recommended', () =>
    HttpResponse.json(RecommendedByItemsResponseMock),
  ),
  http.get('http://localhost/v3/shares/friends', () =>
    HttpResponse.json(ShareFriendsResponseMock, {
      headers: PAGINATION_HEADERS,
    }),
  ),
  http.get('http://localhost/v3/shares/friends/:userId', ({ params }) => {
    const userId = Number(params.userId);

    if (userId === SHARE_FRIEND_WITH_SHARES_ID) {
      return HttpResponse.json(ShareThreadResponseMock, {
        headers: PAGINATION_HEADERS,
      });
    }

    if (userId === SHARE_FRIEND_WITHOUT_SHARES_ID) {
      return HttpResponse.json(
        { friend: { share_code: SHARE_FRIEND_CODE }, items: [] },
        { headers: PAGINATION_HEADERS },
      );
    }

    return HttpResponse.json({ error: 'not_friends' }, { status: 403 });
  }),
  http.get('http://localhost/v3/shares/titles', () =>
    HttpResponse.json(ShareTitlesResponseMock, {
      headers: PAGINATION_HEADERS,
    }),
  ),
  http.get('http://localhost/v3/shares/unread-count', () =>
    HttpResponse.json({ count: 2 }),
  ),
  http.post('http://localhost/v3/shares/send', async ({ request }) => {
    const { user_ids } = (await request.json()) as { user_ids: number[] };

    return HttpResponse.json({ sent: user_ids, rejected: [] });
  }),
];
