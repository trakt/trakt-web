import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import { useTrack } from '$lib/features/analytics/useTrack.ts';
import { defineMutation } from '$lib/features/query/defineMutation.ts';
import { useMutation } from '$lib/features/query/useMutation.ts';
import { deleteMediaSyncConnectionRequest } from '$lib/requests/media-sync/deleteMediaSyncConnectionRequest.ts';
import {
  type MediaSyncConnectionChanges,
  updateMediaSyncConnectionRequest,
} from '$lib/requests/media-sync/updateMediaSyncConnectionRequest.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { anyTrue } from '$lib/utils/store/anyTrue.ts';

import { useSyncAccounts } from './useSyncAccounts.ts';

export function useManageServer(connectionId: number) {
  const { track } = useTrack(AnalyticsEvent.PlexServer);

  const invalidations = [
    InvalidateAction.MediaSync.Connections,
    InvalidateAction.MediaSync.Runs,
  ];

  const accounts = useSyncAccounts(connectionId);

  const update = useMutation(
    defineMutation({
      key: 'media-sync:update-connection',
      request: (changes: MediaSyncConnectionChanges) =>
        updateMediaSyncConnectionRequest({ connectionId, changes }),
      invalidations,
      onFailure: 'inline',
    }),
  );

  const remove = useMutation(
    defineMutation({
      key: 'media-sync:delete-connection',
      request: () => deleteMediaSyncConnectionRequest({ connectionId }),
      invalidations,
      onFailure: 'inline',
    }),
  );

  return {
    accounts,
    save: (changes: MediaSyncConnectionChanges) => {
      track({ action: 'save' });

      return update
        .mutate(changes)
        .then((result) => result.ok)
        .catch(() => false);
    },
    remove: () => {
      track({ action: 'remove' });

      return remove.mutate().catch(() => false);
    },
    isBusy: anyTrue([update.isPending, remove.isPending]),
  };
}
