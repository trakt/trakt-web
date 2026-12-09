import { useActionToast } from '$lib/features/action-toast/useActionToast.ts';
import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import { useTrack } from '$lib/features/analytics/useTrack.ts';
import { useUser } from '$lib/features/auth/stores/useUser.ts';
import * as m from '$lib/features/i18n/messages.ts';
import type { HistoryNoteResult } from '$lib/requests/models/HistoryNoteResult.ts';
import { resolve } from '$lib/utils/store/resolve.ts';

export function useHistoryNoteFailureToast() {
  const { notify } = useActionToast();
  const { user } = useUser();
  const { track: trackGate } = useTrack(AnalyticsEvent.VipGate);

  return async (result: HistoryNoteResult) => {
    if (result === 'saved') return;

    if (result === 'failed') {
      notify({ message: m.text_history_note_failed(), variant: 'error' });
      return;
    }

    const { isVip } = await resolve(user);
    if (!isVip) trackGate({ feature: 'notes' });

    notify({
      message: isVip
        ? m.text_history_note_limit_vip()
        : m.text_history_note_limit_free(),
      variant: 'error',
    });
  };
}
