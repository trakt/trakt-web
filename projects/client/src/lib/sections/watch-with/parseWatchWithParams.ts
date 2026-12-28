import type { MediaType } from '$lib/requests/models/MediaType.ts';
import { MAX_WATCH_WITH_FRIENDS } from './_internal/MAX_WATCH_WITH_FRIENDS.ts';

function toSlugs(value: string | null): string[] {
  const slugs = (value ?? '')
    .split(',')
    .map((slug) => slug.trim())
    .filter(Boolean);

  return [...new Set(slugs)].slice(0, MAX_WATCH_WITH_FRIENDS);
}

function toType(value: string | null): MediaType | undefined {
  return value === 'movie' || value === 'show' ? value : undefined;
}

export function parseWatchWithParams(searchParams: URLSearchParams) {
  return {
    watching: toSlugs(searchParams.get('with')),
    picked: toSlugs(searchParams.get('picked')),
    type: toType(searchParams.get('type')),
  };
}
