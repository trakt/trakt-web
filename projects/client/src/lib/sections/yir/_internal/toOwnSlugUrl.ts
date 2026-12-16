const ME_PREFIX = '/users/me/';

type ToOwnSlugUrlParams = {
  url: URL;
  slug: string | Nil;
};

export function toOwnSlugUrl({ url, slug }: ToOwnSlugUrlParams): URL | null {
  if (!slug) return null;
  if (!url.pathname.startsWith(ME_PREFIX)) return null;

  const own = new URL(url);
  own.pathname = `/users/${encodeURIComponent(slug)}/${url.pathname.slice(ME_PREFIX.length)}`;
  return own;
}
