import type { ShareTitle } from '$lib/requests/models/ShareTitle.ts';
import { SHARE_TITLE_KIM_CODE } from '../response/ShareTitlesResponseMock.ts';
import { SHARE_FRIEND_CODE } from '../response/ShareThreadResponseMock.ts';
import { ShareFriendsMappedMock } from './ShareFriendsMappedMock.ts';

const [harry, kim] = ShareFriendsMappedMock.map(({ user }) => user);

export const ShareTitlesMappedMock: ShareTitle[] = [
  {
    key: 'movie-285613',
    target: {
      type: 'movie',
      id: 285613,
      slug: 'dune-2021',
      title: 'Dune',
      year: 2021,
    },
    lastSharedAt: new Date('2024-12-06T18:42:00.000Z'),
    unreadCount: 2,
    shareCode: SHARE_FRIEND_CODE,
    receivedFrom: [harry!, kim!],
    sentTo: [],
  },
  {
    key: 'season-154997-2',
    target: {
      type: 'season',
      show: { id: 154997, slug: 'severance', title: 'Severance' },
      number: 2,
    },
    lastSharedAt: new Date('2024-12-05T09:15:00.000Z'),
    unreadCount: 1,
    shareCode: SHARE_FRIEND_CODE,
    receivedFrom: [harry!],
    sentTo: [],
  },
  {
    key: 'episode-183593-3-1',
    target: {
      type: 'episode',
      show: { id: 183593, slug: 'the-bear', title: 'The Bear' },
      season: 3,
      number: 1,
      title: 'Tray',
    },
    lastSharedAt: new Date('2024-12-01T19:30:00.000Z'),
    unreadCount: 0,
    shareCode: null,
    receivedFrom: [],
    sentTo: [harry!, kim!],
  },
  {
    key: 'movie-350291',
    target: {
      type: 'movie',
      id: 350291,
      slug: 'parasite-2019',
      title: 'Parasite',
      year: 2019,
    },
    lastSharedAt: new Date('2024-11-16T12:00:00.000Z'),
    unreadCount: 0,
    shareCode: SHARE_TITLE_KIM_CODE,
    receivedFrom: [kim!],
    sentTo: [harry!],
  },
];
