import type { StreamingConnection } from '$lib/requests/models/StreamingConnection.ts';

const HIDDEN_SERVICE_IDS: ReadonlySet<string> = new Set(['youtube', 'vudu']);

export function toWelcomeSyncServices(
  connections: ReadonlyArray<StreamingConnection>,
): ReadonlyArray<StreamingConnection> {
  return connections.filter(
    (connection) =>
      connection.isConnectable &&
      !connection.isConnected &&
      !HIDDEN_SERVICE_IDS.has(connection.id),
  );
}
