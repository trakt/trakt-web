import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import { useTrack } from '$lib/features/analytics/useTrack.ts';
import { defineMutation } from '$lib/features/query/defineMutation.ts';
import { useMutation } from '$lib/features/query/useMutation.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import type { HistoryNote } from '$lib/requests/models/HistoryNote.ts';
import type { HistoryNoteResult } from '$lib/requests/models/HistoryNoteResult.ts';
import { deleteHistoryNoteRequest } from '$lib/requests/queries/users/deleteHistoryNoteRequest.ts';
import { editHistoryNoteRequest } from '$lib/requests/queries/users/editHistoryNoteRequest.ts';
import { postHistoryNoteRequest } from '$lib/requests/queries/users/postHistoryNoteRequest.ts';
import { useHistoryNoteFailureToast } from './useHistoryNoteFailureToast.ts';

type SaveHistoryNoteProps = {
  historyId: number;
  notes: string;
  existing: HistoryNote | Nil;
};

const invalidateWhenSaved = ({ data }: { data: HistoryNoteResult }) =>
  data === 'saved' ? [InvalidateAction.Note.History] : [];

export function useHistoryNoteActions() {
  const { track: trackSave } = useTrack(AnalyticsEvent.HistoryNoteSave);
  const { track: trackDelete } = useTrack(AnalyticsEvent.HistoryNoteDelete);
  const notifyFailure = useHistoryNoteFailureToast();

  const save = useMutation(
    defineMutation({
      key: 'history-note:save',
      request: ({ historyId, notes, existing }: SaveHistoryNoteProps) =>
        existing
          ? editHistoryNoteRequest({ id: existing.id, notes })
          : postHistoryNoteRequest({ historyId, notes }),
      invalidations: invalidateWhenSaved,
    }),
  );

  const remove = useMutation(
    defineMutation({
      key: 'history-note:delete',
      request: (note: HistoryNote) => deleteHistoryNoteRequest({ id: note.id }),
      invalidations: invalidateWhenSaved,
    }),
  );

  const saveNote = async (props: SaveHistoryNoteProps) => {
    const notes = props.notes.trim();
    if (!notes) return 'failed' as const;

    const result = await save
      .mutate({ ...props, notes })
      .catch((): HistoryNoteResult => 'failed');

    if (result === 'saved')
      trackSave({ mode: props.existing ? 'edit' : 'add' });
    await notifyFailure(result);

    return result;
  };

  const deleteNote = async (note: HistoryNote) => {
    const result = await remove
      .mutate(note)
      .catch((): HistoryNoteResult => 'failed');

    if (result === 'saved') trackDelete();
    await notifyFailure(result);

    return result;
  };

  return {
    saveNote,
    deleteNote,
    isSaving: save.isPending,
    isDeleting: remove.isPending,
  };
}
