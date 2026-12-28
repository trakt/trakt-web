import { useActionToast } from '$lib/features/action-toast/useActionToast.ts';
import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import { useTrack } from '$lib/features/analytics/useTrack.ts';
import { useUser } from '$lib/features/auth/stores/useUser.ts';
import * as m from '$lib/features/i18n/messages.ts';
import type { UserLimits } from '$lib/requests/models/UserLimits.ts';
import { resolve } from '$lib/utils/store/resolve.ts';
import { time } from '$lib/utils/timing/time.ts';
import type { Observable } from 'rxjs';
import { addNoteDrawerStore } from './_internal/addNoteDrawerStore.ts';
import { mapToNoteType } from './_internal/mapToNoteType.ts';
import type { NoteDrawerProps } from './models/NoteDrawerProps.ts';

const LOAD_TIMEOUT = time.seconds(10);

const resolveOrNull = <T>(stream: Observable<T>) =>
  resolve(stream, LOAD_TIMEOUT).catch(() => null);

// FIXME: extract generic util to check any limit
const isAtLimit = (limits: UserLimits, isVip: boolean) => {
  const limit = limits.totalNotes;
  const current = limit.current;

  return isVip ? current >= limit.vip : current >= limit.free;
};

export function useAddNoteDrawer() {
  const { notes, limits, user } = useUser();
  const { track: trackGate } = useTrack(AnalyticsEvent.VipGate);
  const { notify } = useActionToast();

  return {
    open: async (props: NoteDrawerProps) => {
      const [currentUser, usageLimits, currentNotes] = await Promise.all([
        resolveOrNull(user),
        resolveOrNull(limits),
        resolveOrNull(notes),
      ]);

      if (!currentUser || !currentNotes) {
        notify({ message: m.error_text_sync_load_failed(), variant: 'error' });
        return;
      }

      if (usageLimits && isAtLimit(usageLimits, currentUser.isVip)) {
        if (!currentUser.isVip) trackGate({ feature: 'notes' });
        return;
      }

      const mediaNotes =
        props.mediaType === 'movie'
          ? currentNotes.movies.get(props.id)
          : currentNotes.shows.get(props.id);

      // FIXME: remove this when notes are editable
      if (mediaNotes?.includes(mapToNoteType(props.type))) {
        return;
      }

      addNoteDrawerStore.open(props);
    },
  };
}
