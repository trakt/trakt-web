import type { CreateQueryOptions } from '$lib/features/query/types.ts';
import { useQuery } from '$lib/features/query/useQuery.ts';
import type { MediaType } from '$lib/requests/models/MediaType.ts';
import type { MovieEntry } from '$lib/requests/models/MovieEntry.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';
import { movieSummaryQuery } from '$lib/requests/queries/movies/movieSummaryQuery.ts';
import { showSummaryQuery } from '$lib/requests/queries/shows/showSummaryQuery.ts';
import { map, type Observable } from 'rxjs';

type LoreEntryTarget<TType extends MediaType> = {
  type: TType;
  slug: string;
};

type LoreEntry<TType extends MediaType> = TType extends 'movie'
  ? MovieEntry
  : ShowEntry;

function toEntryQuery({ type, slug }: LoreEntryTarget<MediaType>) {
  return (
    type === 'movie' ? movieSummaryQuery({ slug }) : showSummaryQuery({ slug })
  ) as CreateQueryOptions<MovieEntry | ShowEntry>;
}

export function useLoreEntry<TType extends MediaType>(
  target$: Observable<LoreEntryTarget<TType>>,
) {
  return useQuery(target$.pipe(map(toEntryQuery))).pipe(
    map(({ data, isError }) => (isError && !data ? null : data)),
  ) as Observable<LoreEntry<TType> | null | undefined>;
}
