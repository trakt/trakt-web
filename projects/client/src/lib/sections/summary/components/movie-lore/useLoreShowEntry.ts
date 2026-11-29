import { useQuery } from '$lib/features/query/useQuery.ts';
import { showSummaryQuery } from '$lib/requests/queries/shows/showSummaryQuery.ts';
import { map, type Observable } from 'rxjs';

export function useLoreShowEntry(slug$: Observable<string>) {
  return useQuery(slug$.pipe(map((slug) => showSummaryQuery({ slug })))).pipe(
    map(({ data, isError }) => (isError && !data ? null : data)),
  );
}
