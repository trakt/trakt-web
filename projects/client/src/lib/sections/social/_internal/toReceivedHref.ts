import type { ShareTitle } from '$lib/requests/models/ShareTitle.ts';
import { toShareUrl } from '$lib/utils/url/toShareUrl.ts';

export function toReceivedHref(
  url: string,
  { shareCode }: Pick<ShareTitle, 'shareCode'>,
): string {
  return shareCode ? toShareUrl({ url, shareCode }) : url;
}
