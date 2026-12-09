import type { Avatar } from '$lib/requests/models/Avatar.ts';
import { defaultAvatar } from '$lib/utils/avatar/defaultAvatar.ts';
import { prependHttps } from '$lib/utils/url/prependHttps.ts';

type AvatarSource = Parameters<typeof defaultAvatar>[0] & {
  url: string | Nil;
};

const PLACEHOLDER_PATH = '/placeholders/';
const GRAVATAR_HOST = /(^|\.)gravatar\.com$/;

function toUrl(url: string) {
  try {
    return new URL(prependHttps(url));
  } catch {
    return null;
  }
}

/*
  Gravatar answers with the user's own photo, or with the image named in `d`
  when they have none. The API names a Futurama placeholder there; `404`
  makes the request fail instead, so the image falls back to our default.
*/
function withoutGravatarDefault(url: URL) {
  const next = new URL(url);
  next.searchParams.set('d', '404');

  return next.toString();
}

export function toAvatar({ url, ...user }: AvatarSource): Avatar {
  const fallback = defaultAvatar(user);
  const parsed = toUrl(url ?? '');

  if (!url?.trim() || !parsed) return { url: fallback, fallback };
  if (GRAVATAR_HOST.test(parsed.hostname)) {
    return { url: withoutGravatarDefault(parsed), fallback };
  }
  if (parsed.pathname.includes(PLACEHOLDER_PATH)) {
    return { url: fallback, fallback };
  }

  return { url: parsed.toString(), fallback };
}
