import { SEO_ORIGIN } from '$lib/features/seo/seoOrigin.ts';
import { toRelativeMarkdownLinks } from '$lib/utils/markdown/toRelativeMarkdownLinks.ts';
import { prependHttps } from '$lib/utils/url/prependHttps.ts';
import type { LoreMovieResponse } from '../models/LoreMovieResponse.ts';
import type { MovieLore } from '../models/MovieLore.ts';
import type { MovieLoreResponse } from '../models/MovieLoreResponse.ts';
import { mapToLoreTitle } from './mapToLoreTitle.ts';

function toRelative(text: string) {
  return toRelativeMarkdownLinks(text, SEO_ORIGIN);
}

function mapToLoreMovie(movie: LoreMovieResponse) {
  return mapToLoreTitle('movies', movie);
}

function mapToLoreShow(show: LoreMovieResponse) {
  return mapToLoreTitle('shows', show);
}

export function mapToMovieLore(response?: MovieLoreResponse): MovieLore | null {
  if (!response) {
    return null;
  }

  return {
    kind: response.kind,
    setup: response.setup.map(toRelative),
    watchFirst: response.watchFirst
      ? {
          verdict: response.watchFirst.verdict,
          note: toRelative(response.watchFirst.note),
          movies: response.watchFirst.movies.map(mapToLoreMovie),
          shows: (response.watchFirst.shows ?? []).map(mapToLoreShow),
        }
      : null,
    earlier: response.earlier.map(mapToLoreMovie),
    attribution: prependHttps(response.attribution) ?? null,
    locked: response.locked ?? null,
    lore: (response.lore ?? []).map(toRelative),
    previously: (response.previously ?? []).map(({ movie, summary }) => ({
      movie: mapToLoreMovie(movie),
      summary: toRelative(summary),
    })),
    previouslyShows: (response.previouslyShows ?? []).map(
      ({ show, summary }) => ({
        show: mapToLoreShow(show),
        summary: toRelative(summary),
      }),
    ),
  };
}
