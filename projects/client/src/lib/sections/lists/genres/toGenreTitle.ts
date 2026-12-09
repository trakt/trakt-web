import type { Genre } from '@trakt/api';

type ToGenreTitleParams = {
  selection: string | null;
  fallback: Genre;
  genres: ReadonlyArray<Genre>;
  translate: (genre: Genre) => string;
};

export function toGenreTitle({
  selection,
  fallback,
  genres,
  translate,
}: ToGenreTitleParams): string {
  const selected = (selection ?? '')
    .split(',')
    .map((value) => genres.find((genre) => genre === value))
    .filter((genre) => genre !== undefined);

  if (selected.length === 0) return translate(fallback);

  return selected.map(translate).join(', ');
}
