import { type ApiParams, rawApiFetch } from '$lib/requests/api.ts';
import { toHistoryNoteResult } from '$lib/requests/_internal/toHistoryNoteResult.ts';
import type { HistoryNoteResult } from '$lib/requests/models/HistoryNoteResult.ts';

type DeleteHistoryNoteParams = {
  id: number;
} & ApiParams;

export async function deleteHistoryNoteRequest({
  fetch,
  id,
}: DeleteHistoryNoteParams): Promise<HistoryNoteResult> {
  const response = await rawApiFetch({
    fetch,
    path: `/notes/${id}`,
    init: { method: 'DELETE' },
  });

  return toHistoryNoteResult(response);
}
