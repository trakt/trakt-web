import type { Genre } from '@trakt/api';

const CROWD_FAVORITES: ReadonlyArray<Genre> = [
  'action',
  'comedy',
  'drama',
  'horror',
  'science-fiction',
  'thriller',
  'animation',
];

type PickBrowseGenresParams = {
  loved: ReadonlyArray<string>;
  genres: ReadonlyArray<Genre>;
  limit: number;
};

export function pickBrowseGenres({
  loved,
  genres,
  limit,
}: PickBrowseGenresParams): Genre[] {
  const lovedGenres = loved
    .map((value) => genres.find((genre) => genre === value))
    .filter((genre) => genre !== undefined);

  return Array.from(new Set([...lovedGenres, ...CROWD_FAVORITES])).slice(
    0,
    limit,
  );
}
