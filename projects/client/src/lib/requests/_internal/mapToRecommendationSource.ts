import { dedupe } from '$lib/utils/array/dedupe.ts';
import type { RecommendationSource } from '../models/RecommendationSource.ts';
import type { Source } from '../models/RecommendationsResponse.ts';
import { mapToMovieEntry } from './mapToMovieEntry.ts';
import { mapToShowEntry } from './mapToShowEntry.ts';

export function mapToRecommendationSource(
  source: Source,
): RecommendationSource {
  const base =
    'movie' in source
      ? { mediaType: 'movie' as const, media: mapToMovieEntry(source.movie) }
      : { mediaType: 'show' as const, media: mapToShowEntry(source.show) };

  if (source.type === 'subgenre') {
    return {
      id: source.id,
      type: 'subgenre',
      stars: source.stars,
      ...base,
      subgenres: dedupe(({ slug }) => slug, source.subgenres),
    };
  }

  return {
    id: source.id,
    type: source.type,
    stars: source.stars,
    ...base,
  };
}
