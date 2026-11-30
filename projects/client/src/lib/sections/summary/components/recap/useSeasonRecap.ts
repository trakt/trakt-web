import { showSeasonRecapQuery } from '$lib/requests/queries/shows/showSeasonRecapQuery.ts';
import type { Observable } from 'rxjs';
import { useVipScopedQuery } from '../_internal/useVipScopedQuery.ts';

type SeasonRecapTarget = {
  slug: string;
  season: number;
  enabled: boolean;
};

export function useSeasonRecap(target$: Observable<SeasonRecapTarget>) {
  const { isVip, result } = useVipScopedQuery({
    target$,
    toQuery: ({ target: { slug, season, enabled }, isVip }) =>
      showSeasonRecapQuery({ slug, season, isVip, enabled }),
  });

  return { recap: result, isVip };
}
