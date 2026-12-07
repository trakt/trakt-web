import type { ShareTitlesResponseInput } from '$lib/requests/queries/shares/shareTitlesQuery.ts';
import { ShareFriendsResponseMock } from './ShareFriendsResponseMock.ts';
import { SHARE_FRIEND_CODE } from './ShareThreadResponseMock.ts';

export const SHARE_TITLE_KIM_CODE = 'Pq1xY8mNz4Rt';

const [harry, kim] = ShareFriendsResponseMock.map(({ user }) => user);

export const ShareTitlesResponseMock: ShareTitlesResponseInput = [
  {
    type: 'movie',
    movie: {
      title: 'Dune',
      year: 2021,
      ids: { trakt: 285613, slug: 'dune-2021' },
    },
    last_shared_at: '2024-12-06T18:42:00.000Z',
    unread_count: 2,
    share_code: SHARE_FRIEND_CODE,
    received_from: [harry!, kim!],
    sent_to: [],
  },
  {
    type: 'season',
    season: {
      number: 2,
      show: { title: 'Severance', ids: { trakt: 154997, slug: 'severance' } },
    },
    last_shared_at: '2024-12-05T09:15:00.000Z',
    unread_count: 1,
    share_code: SHARE_FRIEND_CODE,
    received_from: [harry!],
    sent_to: [],
  },
  {
    type: 'episode',
    episode: {
      season: 3,
      number: 1,
      title: 'Tray',
      show: { title: 'The Bear', ids: { trakt: 183593, slug: 'the-bear' } },
    },
    last_shared_at: '2024-12-01T19:30:00.000Z',
    unread_count: 0,
    share_code: null,
    received_from: [],
    sent_to: [harry!, kim!],
  },
  {
    type: 'movie',
    movie: {
      title: 'Parasite',
      year: 2019,
      ids: { trakt: 350291, slug: 'parasite-2019' },
    },
    last_shared_at: '2024-11-16T12:00:00.000Z',
    unread_count: 0,
    share_code: SHARE_TITLE_KIM_CODE,
    received_from: [kim!],
    sent_to: [harry!],
  },
];
