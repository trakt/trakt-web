import { toMediaImageUrl } from '$lib/utils/url/toMediaImageUrl.ts';
import type { ManyFace } from './ManyFace.ts';
import type { ManyFacesEntry } from './ManyFacesEntry.ts';

type ToManyFacesProps = {
  entries: ReadonlyArray<ManyFacesEntry>;
  slug: string;
  personId: number;
  token: string | null;
  headshot: string;
};

function toSrc({
  entry,
  slug,
  personId,
  token,
}: Omit<ToManyFacesProps, 'entries' | 'headshot'> & { entry: ManyFacesEntry }) {
  if (entry.source === 'still') {
    return `/prototype/many-faces/${slug}/${entry.movieId}.webp`;
  }

  const url = toMediaImageUrl({
    type: 'portraits',
    id: `movie-${entry.movieId}-${personId}`,
    slot: 'portrait',
    size: 'medium',
  });
  return `${url}?verify=${token}`;
}

/**
 * The hand of faces, oldest role first, with the person's own photo last.
 * Renders need the portrait token; without one only the stills remain.
 */
export function toManyFaces({
  entries,
  slug,
  personId,
  token,
  headshot,
}: ToManyFacesProps): ReadonlyArray<ManyFace> {
  const faces = entries
    .filter((entry) => entry.source === 'still' || token)
    .map((entry) => ({
      key: `movie-${entry.movieId}`,
      src: toSrc({ entry, slug, personId, token }),
      character: entry.character,
      title: entry.title,
      year: entry.year,
      movieId: entry.movieId,
    }));

  return [
    ...[...faces].sort((a, b) => a.year - b.year),
    {
      key: 'headshot',
      src: headshot,
      character: null,
      title: null,
      year: null,
      movieId: null,
    },
  ];
}
