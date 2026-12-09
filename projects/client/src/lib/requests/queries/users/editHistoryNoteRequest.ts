import { type ApiParams, rawApiFetch } from '$lib/requests/api.ts';
import { toHistoryNoteResult } from '$lib/requests/_internal/toHistoryNoteResult.ts';
import type { HistoryNoteResult } from '$lib/requests/models/HistoryNoteResult.ts';

type EditHistoryNoteParams = {
  id: number;
  notes: string;
} & ApiParams;

export async function editHistoryNoteRequest({
  fetch,
  id,
  notes,
}: EditHistoryNoteParams): Promise<HistoryNoteResult> {
  const response = await rawApiFetch({
    fetch,
    path: `/notes/${id}`,
    init: {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notes }),
    },
  });

  return toHistoryNoteResult(response);
}
