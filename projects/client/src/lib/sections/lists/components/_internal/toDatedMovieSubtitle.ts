import { toTranslatedType } from '$lib/utils/formatting/string/toTranslatedType.ts';

type DatedMovie = { type: 'movie' | 'show'; year?: number | null };

export function toDatedMovieSubtitle({ type, year }: DatedMovie) {
  const label = toTranslatedType(type);
  return year ? `${label} · ${year}` : label;
}
