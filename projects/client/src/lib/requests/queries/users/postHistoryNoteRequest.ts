import { type ApiParams, rawApiFetch } from '$lib/requests/api.ts';
import { toHistoryNoteResult } from '$lib/requests/_internal/toHistoryNoteResult.ts';
import type { HistoryNoteResult } from '$lib/requests/models/HistoryNoteResult.ts';

type PostHistoryNoteParams = {
  historyId: number;
  notes: string;
} & ApiParams;

export async function postHistoryNoteRequest({
  fetch,
  historyId,
  notes,
}: PostHistoryNoteParams): Promise<HistoryNoteResult> {
  const response = await rawApiFetch({
    fetch,
    path: '/notes',
    init: {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        attached_to: { type: 'history', id: historyId },
        notes,
        privacy: 'private',
      }),
    },
  });

  return toHistoryNoteResult(response);
}
