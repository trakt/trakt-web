import type { StreamingConnection } from '$lib/requests/models/StreamingConnection.ts';
import { describe, expect, it } from 'vitest';
import { toFreeSyncState } from './toFreeSyncState.ts';

function connection(
  overrides: Partial<StreamingConnection> = {},
): StreamingConnection {
  return {
    id: 'netflix',
    key: 'streaming-connection-netflix',
    name: 'Netflix',
    isConnectable: true,
    isConnected: false,
    isActive: false,
    isFreeSynced: false,
    ...overrides,
  };
}

describe('util: toFreeSyncState', () => {
  it('should be unused when there are no connections', () => {
    expect(toFreeSyncState([])).to.equal('unused');
  });

  it('should be unused when nothing is connected or free-synced', () => {
    expect(
      toFreeSyncState([connection(), connection({ id: 'hulu' })]),
    ).to.equal('unused');
  });

  it('should be syncing while a service is connected', () => {
    const connections = [
      connection({ isConnected: true, isActive: true }),
      connection({ id: 'hulu', isConnectable: false }),
    ];

    expect(toFreeSyncState(connections)).to.equal('syncing');
  });

  it('should be used once a service is free-synced', () => {
    const connections = [
      connection({ isConnectable: false, isFreeSynced: true }),
      connection({ id: 'hulu', isConnectable: false }),
    ];

    expect(toFreeSyncState(connections)).to.equal('used');
  });

  it('should prefer used over syncing', () => {
    const connections = [
      connection({ isFreeSynced: true }),
      connection({ id: 'hulu', isConnected: true }),
    ];

    expect(toFreeSyncState(connections)).to.equal('used');
  });
});
