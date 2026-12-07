import type { ShareThreadResponseInput } from '$lib/requests/queries/shares/shareThreadQuery.ts';

export const SHARE_FRIEND_CODE = 'Kj3nP0qWx7Zt';

export const ShareThreadResponseMock: ShareThreadResponseInput = {
  friend: { share_code: SHARE_FRIEND_CODE },
  items: [
    {
      direction: 'received',
      sent_at: '2024-12-06T18:42:00.000Z',
      opened_at: null,
      type: 'season',
      season: {
        number: 2,
        show: { title: 'Severance', ids: { trakt: 154997, slug: 'severance' } },
      },
    },
    {
      direction: 'received',
      sent_at: '2024-12-06T09:15:00.000Z',
      opened_at: null,
      type: 'movie',
      movie: {
        title: 'Dune',
        year: 2021,
        ids: { trakt: 285613, slug: 'dune-2021' },
      },
    },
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
    {
      direction: 'sent',
      sent_at: '2024-12-01T19:30:00.000Z',
      opened_at: '2024-12-03T08:00:00.000Z',
      type: 'episode',
      episode: {
        season: 3,
        number: 1,
        title: 'Tray',
        show: { title: 'The Bear', ids: { trakt: 183593, slug: 'the-bear' } },
      },
    },
    {
      direction: 'received',
      sent_at: '2024-11-20T12:00:00.000Z',
      opened_at: '2024-11-20T13:00:00.000Z',
      type: 'person',
      person: {
        name: 'Florence Pugh',
        ids: { trakt: 524731, slug: 'florence-pugh' },
      },
    },
    {
      direction: 'sent',
      sent_at: '2024-11-18T12:00:00.000Z',
      opened_at: '2024-11-19T12:00:00.000Z',
      type: 'list',
      list: {
        name: 'Best of A24',
        ids: { trakt: 6571190, slug: 'best-of-a24' },
        user: { ids: { slug: 'harry_du_bois' } },
      },
    },
    {
      direction: 'received',
      sent_at: '2024-11-17T12:00:00.000Z',
      opened_at: null,
      type: 'list',
      list: {
        name: 'Trakt Picks',
        ids: { trakt: 7100001, slug: 'trakt-picks' },
        user: { ids: { slug: null } },
      },
    },
  ],
};
