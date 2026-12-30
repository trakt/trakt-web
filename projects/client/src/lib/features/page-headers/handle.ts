import { IS_PROD } from '$lib/utils/env/index.ts';
import type { Handle } from '@sveltejs/kit';

const PAGE_POLICY = [
  "frame-ancestors 'self' https://trakt.tv https://*.trakt.tv",
  "base-uri 'self'",
  "object-src 'none'",
].join('; ');

const DEFAULT_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
} as const;

const PAGE_HEADERS = {
  'Content-Security-Policy': PAGE_POLICY,
} as const;

const PRODUCTION_HEADERS = {
  'Strict-Transport-Security': 'max-age=31536000',
} as const;

const isPage = (response: Response) =>
  response.headers.get('content-type')?.includes('text/html') ?? false;

export const handle: Handle = async ({ event, resolve }) => {
  const response = await resolve(event);
  const headers = new Headers(response.headers);

  const defaults = {
    ...DEFAULT_HEADERS,
    ...(isPage(response) ? PAGE_HEADERS : {}),
    ...(IS_PROD ? PRODUCTION_HEADERS : {}),
  };

  Object.entries(defaults)
    .filter(([name]) => !headers.has(name))
    .forEach(([name, value]) => headers.set(name, value));

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
};
