import type { MediaType } from '$lib/requests/models/MediaType.ts';
import { mediaLoreQuery } from '$lib/requests/queries/media/mediaLoreQuery.ts';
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
      mediaLoreQuery({ type, slug, isVip }),
  });

  return { lore: result, isVip };
}
