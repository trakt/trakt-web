import { useAllPagesInfiniteQuery } from '$lib/features/query/useQuery.ts';
import type { HistoryNote } from '$lib/requests/models/HistoryNote.ts';
import { historyNotesQuery } from '$lib/requests/queries/users/historyNotesQuery.ts';
import { map, type Observable } from 'rxjs';
import { toHistoryNoteMap } from './toHistoryNoteMap.ts';

const NOTES_PAGE_SIZE = 100;

export function useHistoryNotes(): Observable<
  ReadonlyMap<number, HistoryNote>
> {
  return useAllPagesInfiniteQuery(
    historyNotesQuery({ limit: NOTES_PAGE_SIZE }),
  ).pipe(
    map((query) =>
      toHistoryNoteMap(query.data?.pages.flatMap((page) => page.entries) ?? []),
    ),
  );
}
