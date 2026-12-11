import type { YounifyConnectionWithFreeSync } from '$lib/requests/models/YounifyConnectionWithFreeSync.ts';

export const StreamingConnectionsResponseMock: YounifyConnectionWithFreeSync[] =
  [
    {
      id: 'hbomax',
      name: 'HBO Max',
      vip: true,
      color: '#5822b4',
      images: {
        logo: 'media.trakt.tv/images/younify/hbomax/logo.png',
      },
      connectable: false,
      connected: false,
      active: false,
      profile: null,
      last_synced_at: null,
      free_synced: false,
    },
    {
      id: 'amazon',
      name: 'Prime Video',
      vip: false,
      color: '#00a8e1',
      images: {
        logo: 'media.trakt.tv/images/younify/amazon/logo.png',
      },
      connectable: true,
      connected: true,
      active: true,
      profile: 'Justin',
      last_synced_at: '2025-05-28T14:51:00.000Z',
      free_synced: false,
    },
    {
      id: 'appletv',
      name: 'Apple TV',
      vip: false,
      color: '#000000',
      images: {
        logo: 'media.trakt.tv/images/younify/appletv/logo.png',
      },
      connectable: true,
      connected: true,
      active: false,
      profile: null,
      last_synced_at: '2000-01-01T00:00:00.000Z',
      free_synced: false,
    },
    {
      id: 'netflix',
      name: 'Netflix',
      vip: true,
      color: '#e50914',
      images: {
        logo: 'media.trakt.tv/images/younify/netflix/logo.png',
      },
      connectable: false,
      connected: false,
      active: false,
      profile: null,
      last_synced_at: null,
      free_synced: false,
    },
  ];
