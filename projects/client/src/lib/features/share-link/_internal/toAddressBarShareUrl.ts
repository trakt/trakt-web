import {
  PREFETCH_SHARE_PARAM,
  SHARE_VIA_PARAM,
} from '$lib/utils/requests/shouldPrefetch.ts';

const ADDRESS_BAR_VIA = 'url';

type ToAddressBarShareUrlParams = {
  url: URL;
  shareCode: string | Nil;
};

export function toAddressBarShareUrl({
  url,
  shareCode,
}: ToAddressBarShareUrlParams): URL | null {
  if (!shareCode) return null;

  const isStamped =
    url.searchParams.get(PREFETCH_SHARE_PARAM) === shareCode &&
    url.searchParams.get(SHARE_VIA_PARAM) === ADDRESS_BAR_VIA;
  if (isStamped) return null;

  const stamped = new URL(url);
  stamped.searchParams.set(PREFETCH_SHARE_PARAM, shareCode);
  stamped.searchParams.set(SHARE_VIA_PARAM, ADDRESS_BAR_VIA);
  return stamped;
}
