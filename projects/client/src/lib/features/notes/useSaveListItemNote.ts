import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import { useTrack } from '$lib/features/analytics/useTrack.ts';
import { defineMutation } from '$lib/features/query/defineMutation.ts';
import { useMutation } from '$lib/features/query/useMutation.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { updateListItemNoteRequest } from '$lib/requests/queries/users/updateListItemNoteRequest.ts';
import type { ListItemNoteTarget } from './models/ListItemNoteTarget.ts';
import { toListItemNoteChange } from './_internal/toListItemNoteChange.ts';

type SaveListItemNoteProps = {
  target: ListItemNoteTarget;
  notes: string;
};

export function useSaveListItemNote() {
  const trackers = {
    add: useTrack(AnalyticsEvent.AddNote).track,
    edit: useTrack(AnalyticsEvent.EditNote).track,
    delete: useTrack(AnalyticsEvent.DeleteNote).track,
  };

  const save = useMutation(
    defineMutation({
      key: 'list:item_note',
      request: updateListItemNoteRequest,
      invalidations: [InvalidateAction.List.ItemNote],
    }),
  );

  const saveNote = async ({ target, notes }: SaveListItemNoteProps) => {
    const trimmed = notes.trim();
    const change = toListItemNoteChange({
      previous: target.notes,
      next: trimmed,
    });

    if (!change) {
      return true;
    }

    trackers[change]({ type: 'list-item' });

    return await save
      .mutate({ list: target.list, itemId: target.itemId, notes: trimmed })
      .catch(() => false);
  };

  return {
    saveNote,
    isSaving: save.isPending,
  };
}
