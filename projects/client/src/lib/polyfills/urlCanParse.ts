// Polyfill for URL.canParse (Safari 17, Chrome 120).
// Sentry: TRAKT-WEB-D6X. The share button checks its link with it, so older
// iOS browsers crash on summary pages and the rate-now toast.
export function urlCanParse(url: string | URL, base?: string | URL): boolean {
  try {
    new URL(url, base);
    return true;
  } catch {
    return false;
  }
}

if (typeof URL.canParse !== 'function') {
  Object.defineProperty(URL, 'canParse', {
    value: urlCanParse,
    writable: true,
    configurable: true,
  });
}
