import { SENDABLE_ROUTES } from './_internal/SENDABLE_ROUTES.ts';

export function toSendablePath(url: string): string | null {
  const pathname = URL.canParse(url, 'https://app.trakt.tv')
    ? new URL(url, 'https://app.trakt.tv').pathname
    : null;

  if (pathname == null) return null;

  return SENDABLE_ROUTES.some(({ pattern }) => pattern.test(pathname))
    ? pathname
    : null;
}
