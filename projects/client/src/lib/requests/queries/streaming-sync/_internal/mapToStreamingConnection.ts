import type { StreamingConnection } from '$lib/requests/models/StreamingConnection.ts';
import { prependHttps } from '$lib/utils/url/prependHttps.ts';
import type { YounifyConnectionWithFreeSync } from '$lib/requests/models/YounifyConnectionWithFreeSync.ts';

function mapToColor(color: string | Nil): string | undefined {
  const hexColorRegex = /^#[0-9A-Fa-f]{6}$/;

  if (!color || !hexColorRegex.test(color)) {
    return undefined;
  }

  return color;
}

export function mapToStreamingConnection(
  connection: YounifyConnectionWithFreeSync,
): StreamingConnection {
  return {
    id: connection.id,
    key: `streaming-connection-${connection.id}`,
    name: connection.name,
    color: mapToColor(connection.color),
    logoUrl: prependHttps(connection.images?.logo),
    isConnectable: connection.connectable,
    isConnected: connection.connected,
    isActive: connection.active,
    isFreeSynced: connection.free_synced ?? false,
    profile: connection.profile,
    lastSyncedAt: connection.last_synced_at
      ? new Date(connection.last_synced_at)
      : undefined,
  };
}
