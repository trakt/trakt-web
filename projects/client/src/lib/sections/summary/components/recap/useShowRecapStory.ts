import { showRecapStoryQuery } from '$lib/requests/queries/shows/showRecapStoryQuery.ts';
import type { Observable } from 'rxjs';
import { useVipScopedQuery } from '../_internal/useVipScopedQuery.ts';

type ShowRecapStoryTarget = {
  slug: string;
  through: number;
  enabled: boolean;
};

export function useShowRecapStory(target$: Observable<ShowRecapStoryTarget>) {
  const { result } = useVipScopedQuery({
    target$,
    toQuery: ({ target: { slug, through, enabled }, isVip }) =>
      showRecapStoryQuery({ slug, through, enabled: enabled && isVip }),
  });

  return { story: result };
}
