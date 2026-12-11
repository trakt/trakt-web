import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { useStreamingConnections } from '$lib/features/streaming-sync/useStreamingConnections.ts';
import { combineLatest, map } from 'rxjs';
import { toFreeSyncState } from './toFreeSyncState.ts';

export function useFreeSync() {
  const { connections } = useStreamingConnections();
  const { user } = useUser();

  const state = combineLatest([connections, user]).pipe(
    map(([list, $user]) => ($user?.isVip ? null : toFreeSyncState(list))),
  );

  const syncedService = connections.pipe(
    map((list) => list.find((connection) => connection.isFreeSynced)),
  );

  return { state, syncedService };
}
