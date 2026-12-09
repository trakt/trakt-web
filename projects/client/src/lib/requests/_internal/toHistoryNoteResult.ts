import type { HistoryNoteResult } from '../models/HistoryNoteResult.ts';

const NOTE_LIMIT_STATUS = 420;

export function toHistoryNoteResult(response: Response): HistoryNoteResult {
  if (response.ok) return 'saved';

  return response.status === NOTE_LIMIT_STATUS ? 'limit' : 'failed';
}
