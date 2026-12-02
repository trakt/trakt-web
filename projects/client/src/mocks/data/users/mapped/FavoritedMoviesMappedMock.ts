import type { FavoritedEntry } from '$lib/requests/models/FavoritedEntry.ts';
import { MovieHereticMappedMock } from '../../summary/movies/heretic/mapped/MovieHereticMappedMock.ts';

export const FavoritedMoviesMappedMock: FavoritedEntry[] = [
  {
    id: 1157183360,
    notes: null,
    favoritedAt: new Date('2025-01-16T17:37:18.000Z'),
    key: 'movie-916302',
    rank: 1,
    item: MovieHereticMappedMock,
  },
];
