import { useQueryClient } from '$lib/features/query/_internal/queryClientContext.ts';
import type { YirMostWatchedItem } from '$lib/requests/models/YirDetail.ts';
import { showNextEpisodeQuery } from '$lib/requests/queries/shows/showNextEpisodeQuery.ts';
import { MAX_DATE } from '$lib/utils/constants.ts';
import type { QueryClient } from '@tanstack/query-core';
import { from, map, type Observable } from 'rxjs';
import { fetchYirQuery } from './fetchYirQuery.ts';
import { orderYirComingBack } from './orderYirComingBack.ts';
import { pickYirComingBack } from './pickYirComingBack.ts';
import type { YirComingBackShow } from './YirComingBackShow.ts';

type UseYirComingBackProps = {
  mostWatched: ReadonlyArray<YirMostWatchedItem>;
};

const hasDate = (date: Date) =>
  !Number.isNaN(date.getTime()) && date.getTime() < MAX_DATE.getTime();

async function toComingBackShow({
  client,
  item,
}: {
  client: QueryClient;
  item: YirMostWatchedItem;
}): Promise<YirComingBackShow> {
  const { entry, plays } = item;
  const next = await fetchYirQuery({
    client,
    options: showNextEpisodeQuery({ slug: entry.slug }),
  });

  return {
    key: entry.key,
    slug: entry.slug,
    title: entry.title,
    poster: entry.poster.url.medium,
    artwork: entry.thumb.url,
    plays,
    season: next?.season ?? null,
    episode: next?.number ?? null,
    airDate: next && hasDate(next.airDate) ? next.airDate : null,
  };
}

/**
 * The viewer's returning shows with the date of their next episode. Emits
 * once every date has settled, so rows never flip from a guess to a date.
 */
export function useYirComingBack({ mostWatched }: UseYirComingBackProps): {
  shows: Observable<ReadonlyArray<YirComingBackShow>>;
} {
  const client = useQueryClient();
  const picked = pickYirComingBack({ mostWatched });

  return {
    shows: from(
      Promise.all(picked.map((item) => toComingBackShow({ client, item }))),
    ).pipe(map(orderYirComingBack)),
  };
}
