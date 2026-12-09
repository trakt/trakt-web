import {
  type MovieRelease,
  MovieReleaseSchema,
} from '../models/MovieRelease.ts';

type MovieReleaseRow = {
  country: string;
  release_date: string;
  release_type?: string;
};

export function mapToMovieReleases(
  response: ReadonlyArray<MovieReleaseRow>,
): MovieRelease[] {
  return response.flatMap((row) => {
    const parsed = MovieReleaseSchema.safeParse({
      country: row.country,
      date: row.release_date.slice(0, 10),
      type: row.release_type,
    });

    return parsed.success ? [parsed.data] : [];
  });
}
