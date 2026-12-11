import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';

const BASE_ORIGIN = 'https://trakt.invalid';
const CALLBACK_PATH = '/callback';

function parseRelative(value: string) {
  try {
    return new URL(value, BASE_ORIGIN);
  } catch {
    return null;
  }
}

function isBlockedPath(pathname: string) {
  return (
    pathname === UrlBuilder.landing() ||
    pathname === CALLBACK_PATH ||
    pathname.startsWith(`${CALLBACK_PATH}/`)
  );
}

export function toLoginReturnPath(value: unknown) {
  if (typeof value !== 'string' || !value.startsWith('/')) return null;

  const url = parseRelative(value);

  if (url?.origin !== BASE_ORIGIN) return null;
  if (isBlockedPath(url.pathname)) return null;

  const path = `${url.pathname}${url.search}`;

  return parseRelative(path)?.origin === BASE_ORIGIN ? path : null;
}
