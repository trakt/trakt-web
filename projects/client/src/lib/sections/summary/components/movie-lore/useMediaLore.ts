import type { MediaType } from '$lib/requests/models/MediaType.ts';
import { movieLoreQuery } from '$lib/requests/queries/movies/movieLoreQuery.ts';
import { showLoreQuery } from '$lib/requests/queries/shows/showLoreQuery.ts';
import type { Observable } from 'rxjs';
import { useVipScopedQuery } from '../_internal/useVipScopedQuery.ts';

type MediaLoreTarget = {
  slug: string;
  type: MediaType;
};

export function useMediaLore(target$: Observable<MediaLoreTarget>) {
  const { isVip, result } = useVipScopedQuery({
    target$,
    toQuery: ({ target: { slug, type }, isVip }) =>
      type === 'movie'
        ? movieLoreQuery({ slug, isVip })
        : showLoreQuery({ slug, isVip }),
  });

  return { lore: result, isVip };
}
