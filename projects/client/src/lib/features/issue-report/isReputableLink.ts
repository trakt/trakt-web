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

const SEPARATORS = /[\s<>]/;

export function isReputableLink(value: string): boolean {
  const link = value.trim();
  if (SEPARATORS.test(link)) return false;

  const url = toUrl(link);
  if (!url) return false;
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return false;

  const hostname = url.hostname.toLowerCase();
  return REPUTABLE_HOSTS.some((host) => isHostOrSubdomain(hostname, host));
}
