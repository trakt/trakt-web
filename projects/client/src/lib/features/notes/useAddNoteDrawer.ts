import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import { useTrack } from '$lib/features/analytics/useTrack.ts';
import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { resolve } from '$lib/utils/store/resolve.ts';
import { addNoteDrawerStore } from './_internal/addNoteDrawerStore.ts';
import { isAtNoteLimit } from './_internal/isAtNoteLimit.ts';
import { mapToNoteType } from './_internal/mapToNoteType.ts';
import type { NoteDrawerProps } from './models/NoteDrawerProps.ts';

export function useAddNoteDrawer() {
  const { notes, limits, user } = useUser();
  const { track: trackGate } = useTrack(AnalyticsEvent.VipGate);

  return {
    open: async (props: NoteDrawerProps) => {
      const currentUser = await resolve(user);
      const usageLimits = await resolve(limits);

      if (isAtNoteLimit(usageLimits, currentUser.isVip)) {
        if (!currentUser.isVip) trackGate({ feature: 'notes' });
        return;
      }

      const currentNotes = await resolve(notes);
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
