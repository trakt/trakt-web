type SettledShareCacheControlParams = {
  isSettled: boolean;
  hasExplicitPeriod: boolean;
};

export function settledShareCacheControl({
  isSettled,
  hasExplicitPeriod,
}: SettledShareCacheControlParams): string {
  return isSettled && hasExplicitPeriod
    ? 'public, max-age=86400, s-maxage=86400'
    : 'public, max-age=3600';
}
