const PAUSED_PATH = /^\/users\/[^/]+\/(year|yir)(\/|$)/;

export function isSeasonalPausedPath(pathname: string): boolean {
  return PAUSED_PATH.test(pathname);
}
