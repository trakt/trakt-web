import type { StreamingConnection } from '$lib/requests/models/StreamingConnection.ts';
import type { FreeSyncState } from './FreeSyncState.ts';

export function toFreeSyncState(
  connections: ReadonlyArray<StreamingConnection>,
): FreeSyncState {
  if (connections.some((connection) => connection.isFreeSynced)) {
    return 'used';
  }

  if (connections.some((connection) => connection.isConnected)) {
    return 'syncing';
  }

  return 'unused';
}
