import { toUrl } from '$lib/utils/url/toUrl.ts';

const REPUTABLE_HOSTS = [
  'imdb.com',
  'themoviedb.org',
  'rottentomatoes.com',
  'letterboxd.com',
  'thetvdb.com',
  'metacritic.com',
  'wikipedia.org',
] as const;

const isHostOrSubdomain = (hostname: string, host: string): boolean =>
  hostname === host || hostname.endsWith(`.${host}`);

export function isReputableLink(value: string): boolean {
  const url = toUrl(value.trim());
  if (!url) return false;
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return false;

  const hostname = url.hostname.toLowerCase();
  return REPUTABLE_HOSTS.some((host) => isHostOrSubdomain(hostname, host));
}
