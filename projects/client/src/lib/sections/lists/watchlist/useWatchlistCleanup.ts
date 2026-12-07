import { useActionToast } from '$lib/features/action-toast/useActionToast.ts';
import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import { useTrack } from '$lib/features/analytics/useTrack.ts';
import * as m from '$lib/features/i18n/messages.ts';
import { executeOrEnqueue } from '$lib/features/offline/executeOrEnqueue.ts';
import { toMediaKey } from '$lib/features/offline/toMediaKey.ts';
import { whenExecuted } from '$lib/features/offline/whenExecuted.ts';
import { defineMutation } from '$lib/features/query/defineMutation.ts';
import { useMutation } from '$lib/features/query/useMutation.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { toPluralMessage } from '$lib/utils/formatting/string/toPluralMessage.ts';
import type { CleanupTarget } from './_internal/CleanupTarget.ts';
import { CLEANUP_UNDO_DURATION } from './_internal/CLEANUP_UNDO_DURATION.ts';
import { toCleanupBody } from './_internal/toCleanupBody.ts';

const INVALIDATIONS = [
  InvalidateAction.Watchlisted('movie'),
  InvalidateAction.Watchlisted('show'),
];

function toWatchlistMutation(endpoint: 'watchlist:add' | 'watchlist:remove') {
  return useMutation(
    defineMutation({
      key: endpoint,
      request: (targets: CleanupTarget[]) =>
        executeOrEnqueue({
          endpoint,
          keys: targets.map(({ type, id }) => toMediaKey(type, id)),
          body: toCleanupBody({
            targets,
            includeNotes: endpoint === 'watchlist:add',
          }),
          invalidations: INVALIDATIONS,
        }),
      invalidations: whenExecuted(INVALIDATIONS),
    }),
  );
}

function toRemovedMessage(targets: CleanupTarget[]) {
  const [only] = targets;

  return targets.length === 1 && only
    ? m.action_toast_cleanup_removed({ title: only.title })
    : toPluralMessage(
        targets.length,
        m.action_toast_cleanup_removed_count_one,
        m.action_toast_cleanup_removed_count_other,
      );
}

export function useWatchlistCleanup() {
  const { notify } = useActionToast();
  const { track } = useTrack(AnalyticsEvent.WatchlistCleanup);

  const removal = toWatchlistMutation('watchlist:remove');
  const restoration = toWatchlistMutation('watchlist:add');

  const undo = async (targets: CleanupTarget[]) => {
    track({ action: 'undo' });
    await restoration.mutate(targets);
  };

  const remove = async (
    targets: CleanupTarget[],
    action: 'remove' | 'remove-all',
  ) => {
    if (targets.length === 0) {
      return;
    }

    track({ action });
    await removal.mutate(targets);

    notify({
      message: toRemovedMessage(targets),
      durationMs: CLEANUP_UNDO_DURATION,
      action: {
        text: m.action_toast_action_cleanup_undo(),
        label: m.action_toast_label_cleanup_undo(),
        onAction: () => undo(targets),
      },
    });
  };

  return {
    removeTitle: (target: CleanupTarget) => remove([target], 'remove'),
    removeAll: (targets: CleanupTarget[]) => remove(targets, 'remove-all'),
  };
}
