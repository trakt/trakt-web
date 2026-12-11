import { page } from '$app/state';
import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import { useTrack } from '$lib/features/analytics/useTrack.ts';
import { ConfirmationType } from '$lib/features/confirmation/models/ConfirmationType.ts';
import { useConfirm } from '$lib/features/confirmation/useConfirm.ts';
import { defineMutation } from '$lib/features/query/defineMutation.ts';
import { useMutation } from '$lib/features/query/useMutation.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import type { DataSync } from '$lib/requests/models/DataSync.ts';
import { connectStreamingRequest } from '$lib/requests/queries/streaming-sync/connectStreamingRequest.ts';
import { disconnectStreamingRequest } from '$lib/requests/queries/streaming-sync/disconnectStreamingRequest.ts';
import { refreshStreamingRequest } from '$lib/requests/queries/streaming-sync/refreshStreamingRequest.ts';
import { undoSyncRequest } from '$lib/requests/queries/streaming-sync/undoSyncRequest.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import type { StreamingConnectOrigin } from '$lib/features/streaming-sync/StreamingConnectOrigin.ts';
import { streamingConnectionStatus } from '$lib/features/streaming-sync/streamingConnectionStatus.ts';

export function useStreamingServicesActions() {
  const { confirm } = useConfirm();
  const { track } = useTrack(AnalyticsEvent.StreamingService);

  const refresh = useMutation(
    defineMutation({
      key: 'streaming:refresh',
      request: ({
        serviceId,
        allData,
      }: {
        serviceId: string;
        allData: boolean;
      }) => refreshStreamingRequest({ serviceId, allData }),
      invalidations: [InvalidateAction.StreamingSync.Connection],
    }),
  );

  const disconnect = useMutation(
    defineMutation({
      key: 'streaming:disconnect',
      request: (serviceId: string) => disconnectStreamingRequest({ serviceId }),
      invalidations: [InvalidateAction.StreamingSync.Connection],
    }),
  );

  const undoSync = useMutation(
    defineMutation({
      key: 'streaming:undo-sync',
      request: (syncId: number) => undoSyncRequest({ syncId }),
      invalidations: [InvalidateAction.StreamingSync.Sync],
    }),
  );

  // Younify returns to the dedicated callback route, which normalises its
  // result params before redirecting back to the settings page.
  const buildReturnUrl = () =>
    new URL(
      UrlBuilder.settings.streamingServicesCallback(),
      page.url.origin,
    ).toString();

  const connect = async (
    serviceId: string,
    origin?: StreamingConnectOrigin,
  ) => {
    track({
      action: 'connect',
      service: serviceId,
      ...(origin ? { origin } : {}),
    });

    const url = await connectStreamingRequest({
      serviceId,
      returnUrl: buildReturnUrl(),
    });

    if (url) {
      globalThis.location.href = url;
      return;
    }

    // The mint was rejected (e.g. not connectable, invalid return url).
    streamingConnectionStatus.set({ kind: 'error', serviceId });
  };

  const sync = async (serviceId: string, allData = false) => {
    track({ action: 'sync', service: serviceId });

    await refresh.mutate({ serviceId, allData });
  };

  const unlink = (service: { id: string; name: string }) =>
    confirm({
      type: ConfirmationType.UnlinkStreaming,
      service: service.name,
      onConfirm: () => {
        track({ action: 'unlink', service: service.id });

        return disconnect.mutate(service.id);
      },
    });

  const undo = (sync: Pick<DataSync, 'id' | 'source'>) =>
    confirm({
      type: ConfirmationType.UndoSync,
      onConfirm: () => {
        track({
          action: 'undo',
          ...(sync.source ? { service: sync.source } : {}),
        });

        return undoSync.mutate(sync.id);
      },
    });

  return { connect, sync, unlink, undo };
}
