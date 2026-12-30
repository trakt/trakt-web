const CONNECT_CONTINUE_URLS: ReadonlySet<string> = new Set([
  'https://auth.trakt.tv/connect/continue',
  'https://trakt.tv/connect/continue',
]);

export function toConnectReturnUrl(value: string | Nil) {
  return value && CONNECT_CONTINUE_URLS.has(value) ? value : null;
}
