const ALLOWED_HOST_SUFFIXES = ['trakt.tv', 'gravatar.com'] as const;

function isAllowedHost(hostname: string): boolean {
  return ALLOWED_HOST_SUFFIXES.some(
    (suffix) => hostname === suffix || hostname.endsWith(`.${suffix}`),
  );
}

export function isShareImageUrl(value: string | Nil): boolean {
  if (!value) return true;

  const url = URL.parse(value);
  if (!url) return false;

  return url.protocol === 'https:' && isAllowedHost(url.hostname);
}
