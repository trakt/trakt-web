import { defineInfiniteQuery } from '$lib/features/query/defineQuery.ts';
import { extractPageMeta } from '$lib/requests/_internal/extractPageMeta.ts';
import { mapToHistoryNote } from '$lib/requests/_internal/mapToHistoryNote.ts';
import { type ApiParams, rawApiFetch } from '$lib/requests/api.ts';
import { HistoryNoteSchema } from '$lib/requests/models/HistoryNote.ts';
import {
  type HistoryNoteResponse,
  HistoryNoteResponseSchema,
} from '$lib/requests/models/HistoryNoteResponse.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { PaginatableSchemaFactory } from '$lib/requests/models/Paginatable.ts';
import type { PaginationParams } from '$lib/requests/models/PaginationParams.ts';
import { time } from '$lib/utils/timing/time.ts';

type HistoryNotesParams = ApiParams & PaginationParams;

const HistoryNotesResponseSchema = HistoryNoteResponseSchema.array();

async function historyNotesRequest({
  fetch,
  page = 1,
  limit = 100,
}: HistoryNotesParams) {
  const response = await rawApiFetch({
    fetch,
    path: `/users/me/notes/history?page=${page}&limit=${limit}`,
  });

  if (!response.ok) {
    return {
      body: [] as HistoryNoteResponse[],
      status: 200,
      headers: response.headers,
    };
  }

  return {
    body: HistoryNotesResponseSchema.parse(await response.json()),
    status: 200,
    headers: response.headers,
  };
}

export const historyNotesQuery = defineInfiniteQuery({
  key: 'historyNotes',
  invalidations: [InvalidateAction.Note.History],
  dependencies: (params) => [params.limit],
  request: historyNotesRequest,
  mapper: (response, { page }) => ({
    entries: response.body.map(mapToHistoryNote),
    page: extractPageMeta(response.headers, page),
  }),
  schema: PaginatableSchemaFactory(HistoryNoteSchema),
  ttl: time.hours(1),
});
