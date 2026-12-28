import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import { useTrack } from '$lib/features/analytics/useTrack.ts';
import { defineMutation } from '$lib/features/query/defineMutation.ts';
import { useMutation } from '$lib/features/query/useMutation.ts';
import { createMediaSyncConnectionRequest } from '$lib/requests/media-sync/createMediaSyncConnectionRequest.ts';
import { createPlexPinRequest } from '$lib/requests/media-sync/createPlexPinRequest.ts';
import {
  type MediaSyncFeed,
  MediaSyncFeedSchema,
} from '$lib/requests/media-sync/models/MediaSyncFeed.ts';
import { plexPinStatusRequest } from '$lib/requests/media-sync/plexPinStatusRequest.ts';
import { plexServerAccountsRequest } from '$lib/requests/media-sync/plexServerAccountsRequest.ts';
import { plexServerLibrariesRequest } from '$lib/requests/media-sync/plexServerLibrariesRequest.ts';
import type { MediaSyncAccount } from '$lib/requests/media-sync/models/MediaSyncAccount.ts';
import { PlexServerUnreachableError } from '$lib/requests/media-sync/models/PlexServerUnreachableError.ts';
import type { PlexLibraryOption } from '$lib/requests/media-sync/plexServerLibrariesRequest.ts';
import { registerPlexPinRequest } from '$lib/requests/media-sync/registerPlexPinRequest.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { time } from '$lib/utils/timing/time.ts';
import { BehaviorSubject } from 'rxjs';
import { onDestroy } from 'svelte';
import type { PlexConnectState } from './models/PlexConnectState.ts';
import { PLEX_ACCOUNT_SERVER_ID } from './PLEX_ACCOUNT_SERVER_ID.ts';
import { toDefaultServerId } from './toDefaultServerId.ts';
import { toLibraryChoice } from './toLibraryChoice.ts';
import { isWebhookOnlyServer } from './isWebhookOnlyServer.ts';

const POLL_INTERVAL = time.seconds(2);
const POPUP_NAME = 'trakt-plex-sign-in';
const POPUP_FEATURES = 'width=600,height=720';

type ServerDetails = {
  libraries: PlexLibraryOption[] | null;
  accounts: MediaSyncAccount[] | null;
  isUnreachable: boolean;
};

function settledValue<T>(result: PromiseSettledResult<T>): T | null {
  return result.status === 'fulfilled' ? result.value : null;
}

function isUnreachableResult(result: PromiseSettledResult<unknown>) {
  return (
    result.status === 'rejected' &&
    result.reason instanceof PlexServerUnreachableError
  );
}

export function usePlexConnect({ onConnected }: { onConnected: () => void }) {
  const { track } = useTrack(AnalyticsEvent.PlexConnect);
  const state = new BehaviorSubject<PlexConnectState>({ step: 'idle' });
  const serverDetails = new Map<string, Promise<ServerDetails>>();
  let popup: Window | null = null;
  let pollTimer: ReturnType<typeof setTimeout> | undefined;
  let latestStartId = 0;

  function loadServer(attemptId: string, serverId: string) {
    const cached = serverDetails.get(serverId);
    if (cached) return cached;

    const target = { attemptId, serverId };
    const loading = Promise.allSettled([
      plexServerLibrariesRequest(target),
      plexServerAccountsRequest(target),
    ]).then(([libraries, accounts]) => ({
      libraries: settledValue(libraries),
      accounts: settledValue(accounts),
      isUnreachable: [libraries, accounts].some(isUnreachableResult),
    }));
    serverDetails.set(serverId, loading);
    return loading;
  }

  const create = useMutation(
    defineMutation({
      key: 'media-sync:create-connection',
      request: createMediaSyncConnectionRequest,
      invalidations: [InvalidateAction.MediaSync.Connections],
      onFailure: 'inline',
    }),
  );

  function fail(error: string) {
    track({ action: 'fail' });
    state.next({ step: 'failed', error });
  }

  function stopPolling() {
    clearTimeout(pollTimer);
    pollTimer = undefined;
  }

  function closePopup() {
    popup?.close();
    popup = null;
  }

  onDestroy(() => {
    stopPolling();
    closePopup();
    state.complete();
  });

  function isWaitingOn(attemptId: string) {
    const current = state.value;
    return current.step === 'waiting' && current.attemptId === attemptId;
  }

  async function poll(attemptId: string, deadline: number) {
    if (!isWaitingOn(attemptId)) return;

    if (Date.now() > deadline) {
      closePopup();
      track({ action: 'fail' });
      state.next({ step: 'expired' });
      return;
    }

    const status = await plexPinStatusRequest({ attemptId }).catch(() => null);
    if (!isWaitingOn(attemptId)) return;

    if (status?.status !== 'claimed') {
      pollTimer = setTimeout(() => poll(attemptId, deadline), POLL_INTERVAL);
      return;
    }

    closePopup();
    state.next({
      step: 'choosing',
      attemptId,
      servers: status.servers,
      serverId: null,
      libraries: null,
      libraryIds: [],
      accounts: null,
      accountId: null,
      feeds: MediaSyncFeedSchema.options,
      importHistory: true,
    });

    status.servers
      .filter((server) => server.reachable)
      .forEach((server) => loadServer(attemptId, server.id));

    const serverId = toDefaultServerId(status.servers);
    if (serverId) await chooseServer(serverId);
  }

  async function start() {
    const startId = ++latestStartId;
    track({ action: 'start' });
    stopPolling();
    serverDetails.clear();
    popup = globalThis.window.open('', POPUP_NAME, POPUP_FEATURES);
    state.next({ step: 'starting' });

    try {
      const pin = await createPlexPinRequest();
      if (startId !== latestStartId) return;

      const { attemptId, authUrl, expiresIn } = await registerPlexPinRequest({
        pin,
      });
      if (startId !== latestStartId) return;

      if (popup) popup.location.href = authUrl;
      state.next({ step: 'waiting', attemptId, authUrl });
      poll(attemptId, Date.now() + time.seconds(expiresIn));
    } catch {
      if (startId !== latestStartId) return;

      closePopup();
      fail('sign_in_failed');
    }
  }

  function openSignIn() {
    const current = state.value;
    if (current.step !== 'waiting') return;

    popup = globalThis.window.open(current.authUrl, POPUP_NAME, POPUP_FEATURES);
  }

  function chooseWebhookOnly(
    current: Extract<PlexConnectState, { step: 'choosing' }>,
    serverId: string,
  ) {
    state.next({
      ...current,
      serverId,
      libraries: [],
      libraryIds: [],
      accounts: [],
      accountId: null,
      feeds: MediaSyncFeedSchema.options,
    });
  }

  async function chooseServer(serverId: string) {
    const current = state.value;
    if (current.step !== 'choosing') return;

    if (isWebhookOnlyServer(current.servers, serverId)) {
      chooseWebhookOnly(current, serverId);
      return;
    }

    state.next({
      ...current,
      serverId,
      libraries: null,
      libraryIds: [],
      accounts: null,
      accountId: null,
      feeds:
        serverId === PLEX_ACCOUNT_SERVER_ID
          ? ['watchlist']
          : MediaSyncFeedSchema.options,
    });

    const { libraries, accounts, isUnreachable } = await loadServer(
      current.attemptId,
      serverId,
    );

    const latest = state.value;
    if (latest.step !== 'choosing' || latest.serverId !== serverId) return;

    if (isUnreachable) {
      chooseWebhookOnly(
        {
          ...latest,
          servers: latest.servers.map((server) =>
            server.id === serverId ? { ...server, reachable: false } : server,
          ),
        },
        serverId,
      );
      return;
    }

    if (!libraries || !accounts) {
      fail('server_details_failed');
      return;
    }

    state.next({
      ...latest,
      libraries,
      libraryIds: libraries.map((library) => library.externalId),
      accounts,
      accountId:
        accounts.find((account) => account.selected)?.accountId ?? null,
    });
  }

  function chooseAccount(accountId: string) {
    const current = state.value;
    if (current.step !== 'choosing') return;

    state.next({ ...current, accountId });
  }

  function toggleFeed(feed: MediaSyncFeed) {
    const current = state.value;
    if (current.step !== 'choosing') return;

    state.next({
      ...current,
      feeds: current.feeds.includes(feed)
        ? current.feeds.filter((chosen) => chosen !== feed)
        : [...current.feeds, feed],
    });
  }

  function chooseImportHistory(importHistory: boolean) {
    const current = state.value;
    if (current.step !== 'choosing') return;

    state.next({ ...current, importHistory });
  }

  function toggleLibrary(externalId: string, enabled: boolean) {
    const current = state.value;
    if (current.step !== 'choosing') return;

    state.next({
      ...current,
      libraryIds: toLibraryChoice(current.libraryIds, externalId, enabled),
    });
  }

  async function connect() {
    const current = state.value;
    if (current.step !== 'choosing' || !current.serverId) return;

    const webhookOnly = isWebhookOnlyServer(current.servers, current.serverId);
    state.next({ step: 'connecting', isWebhookOnly: webhookOnly });

    const result = await create
      .mutate({
        attemptId: current.attemptId,
        serverId: current.serverId,
        libraryIds: current.libraryIds,
        feeds: current.feeds,
        syncAccountId: current.accountId,
        importHistory: current.importHistory,
        webhookOnly,
      })
      .catch(() => null);

    if (!result?.ok) {
      fail(result?.error ?? 'connect_failed');
      return;
    }

    track({ action: 'complete' });
    state.next({ step: 'idle' });
    onConnected();
  }

  function cancel() {
    latestStartId += 1;
    stopPolling();
    closePopup();
    state.next({ step: 'idle' });
  }

  return {
    state: state.asObservable(),
    start,
    openSignIn,
    chooseServer,
    chooseAccount,
    toggleFeed,
    chooseImportHistory,
    toggleLibrary,
    connect,
    cancel,
  };
}
