import { OIDC_AUTH_COOKIE_NAME } from '$lib/features/auth/handle.ts';
import { IS_PROD } from '$lib/utils/env/index.ts';
import { time } from '$lib/utils/timing/time.ts';
import { json, type RequestHandler } from '@sveltejs/kit';
import { parseStoredToken } from './_internal/parseStoredToken.ts';

const JSON_CONTENT_TYPE = 'application/json';

const isAppRequest = ({ headers }: Request, { origin }: URL) =>
  headers.get('origin') === origin &&
  (headers.get('content-type')?.startsWith(JSON_CONTENT_TYPE) ?? false);

export const POST: RequestHandler = async ({ request, cookies, url }) => {
  if (!isAppRequest(request, url)) {
    return new Response(null, { status: 403 });
  }

  // Client disconnected before the body finished streaming
  // ("Network connection lost." in CF Workers). Nothing to persist.
  const body: unknown = await request.json().catch(() => null);
  if (!body) {
    return new Response(null, { status: 499 });
  }

  const storedToken = parseStoredToken(body);
  if (!storedToken) {
    return new Response(null, { status: 400 });
  }

  const { expiresAt } = storedToken;
  const maxAge = expiresAt ? time.years(1) / time.seconds(1) : 0;
  const cookieContent = JSON.stringify(storedToken);

  cookies.set(OIDC_AUTH_COOKIE_NAME, cookieContent, {
    path: '/',
    httpOnly: true,
    secure: IS_PROD,
    sameSite: 'lax',
    maxAge,
  });

  return json({ ok: true });
};
