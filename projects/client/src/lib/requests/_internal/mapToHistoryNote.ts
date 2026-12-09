import type { HistoryNote } from '../models/HistoryNote.ts';
import type { HistoryNoteResponse } from '../models/HistoryNoteResponse.ts';

export function mapToHistoryNote(response: HistoryNoteResponse): HistoryNote {
  return {
    id: response.note.id,
    historyId: response.attached_to.id,
    notes: response.note.notes,
    updatedAt: new Date(response.note.updated_at),
  };
}
