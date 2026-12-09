import type { HistoryNote } from '$lib/requests/models/HistoryNote.ts';

export function toHistoryNoteMap(
  notes: ReadonlyArray<HistoryNote>,
): ReadonlyMap<number, HistoryNote> {
  return new Map(notes.map((note) => [note.historyId, note]));
}
