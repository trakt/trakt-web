import type { YounifyConnectionWithFreeSync } from '$lib/requests/models/YounifyConnectionWithFreeSync.ts';
import { describe, expect, it } from 'vitest';
import { mapToStreamingConnection } from './mapToStreamingConnection.ts';

const CONNECTION: YounifyConnectionWithFreeSync = {
  id: 'netflix',
  name: 'Netflix',
  vip: true,
  color: '#e50914',
  images: { logo: 'media.trakt.tv/images/younify/netflix/logo.png' },
  connectable: false,
  connected: false,
  active: false,
  profile: null,
  last_synced_at: '2026-12-09T10:00:00.000Z',
  free_synced: true,
};

describe('mapToStreamingConnection', () => {
  it('should map free_synced to isFreeSynced', () => {
    expect(mapToStreamingConnection(CONNECTION).isFreeSynced).to.equal(true);
  });

  it('should default isFreeSynced to false when the field is missing', () => {
    const { free_synced: _, ...legacy } = CONNECTION;

    expect(mapToStreamingConnection(legacy).isFreeSynced).to.equal(false);
  });
});
