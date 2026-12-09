import { useQuery } from '$lib/features/query/useQuery.ts';
import type { CreateQueryOptions } from '$lib/features/query/types.ts';
import type { EpisodeStats } from '$lib/requests/models/EpisodeStats.ts';
import { episodeStatsQuery } from '$lib/requests/queries/episode/episodeStatsQuery.ts';
import { movieStatsQuery } from '$lib/requests/queries/movies/movieStatsQuery.ts';
import type { HistoryEntry } from '$lib/sections/lists/stores/models/HistoryEntry.ts';
import { map, of } from 'rxjs';

function toStatsQuery(entry: HistoryEntry) {
  if (entry.type === 'movie') {
    return movieStatsQuery({
      slug: entry.movie.slug,
    }) as CreateQueryOptions<EpisodeStats>;
  }

  if (entry.type !== 'episode') return null;

  return episodeStatsQuery({
    slug: entry.show.slug,
    season: entry.episode.season,
    episode: entry.episode.number,
  });
}

export function useHistoryComments(entry: HistoryEntry) {
  const query = toStatsQuery(entry);
  if (!query) return of(0);

  return useQuery(query).pipe(map(($query) => $query.data?.comments ?? 0));
}
