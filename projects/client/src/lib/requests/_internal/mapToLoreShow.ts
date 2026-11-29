import { toMediaImageUrl } from '$lib/utils/url/toMediaImageUrl.ts';
import type { LoreShow } from '../models/LoreShow.ts';
import type { LoreShowResponse } from '../models/LoreShowResponse.ts';

export function mapToLoreShow({
  id,
  slug,
  title,
  year,
  poster,
}: LoreShowResponse): LoreShow {
  return {
    id,
    slug,
    title,
    year: year ?? null,
    poster: poster
      ? toMediaImageUrl({ type: 'shows', id, slot: 'poster', size: 'thumb' })
      : null,
  };
}
