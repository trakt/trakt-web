import type { MediaSocialQueryTarget } from '$lib/requests/queries/media/mediaSocialQuery.ts';

const MOVIE_PATH = /^\/movies\/([^/]+)$/;
const EPISODE_PATH = /^\/shows\/([^/]+)\/seasons\/(\d+)\/episodes\/(\d+)$/;

export function toSocialTarget(path: string): MediaSocialQueryTarget | null {
  const movieSlug = MOVIE_PATH.exec(path)?.at(1);
  if (movieSlug != null) {
    return { type: 'movie', slug: decodeURIComponent(movieSlug) };
  }

  const [, slug, season, episode] = EPISODE_PATH.exec(path) ?? [];
  if (slug == null) return null;

  return {
    type: 'episode',
    slug: decodeURIComponent(slug),
    season: Number(season),
    episode: Number(episode),
  };
}
