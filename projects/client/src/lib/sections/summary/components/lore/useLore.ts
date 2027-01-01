import type { MediaType } from '$lib/requests/models/MediaType.ts';
import { mediaLoreV2Query } from '$lib/requests/queries/media/mediaLoreV2Query.ts';
import type { Observable } from 'rxjs';
import { useVipScopedQuery } from '../_internal/useVipScopedQuery.ts';

type LoreTarget = {
  slug: string;
  type: MediaType;
};

export function useLore(target$: Observable<LoreTarget>) {
  const { isVip, result } = useVipScopedQuery({
    target$,
    toQuery: ({ target: { slug, type }, isVip }) =>
      mediaLoreV2Query({ type, slug, isVip }),
  });

  return { lore: result, isVip };
}
