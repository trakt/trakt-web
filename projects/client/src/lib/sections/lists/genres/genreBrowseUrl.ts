import { FilterKey } from '$lib/features/filters/models/Filter.ts';
import type { Genre } from '@trakt/api';

export function genreBrowseUrl(genre: Genre): string {
  const params = new URLSearchParams({ [FilterKey.Genres]: genre });

  return `/discover/genres/${genre}?${params}`;
}
