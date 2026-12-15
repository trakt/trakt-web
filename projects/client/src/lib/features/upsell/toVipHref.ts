import type { VipPlanDuration } from '$lib/requests/models/VipPlanDuration.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';
import type { VipUpsellSource } from './models/VipUpsellSource.ts';
import { toVipReturnPath } from './toVipReturnPath.ts';

const BASE_ORIGIN = 'https://trakt.invalid';

type VipHrefParams = {
  source?: VipUpsellSource;
  plan?: VipPlanDuration;
  from?: string;
};

export function toVipHref({ source, plan, from }: VipHrefParams) {
  const href = UrlBuilder.vip(source, plan);
  const returnPath = toVipReturnPath(from);
  if (!returnPath) return href;

  const url = new URL(href, BASE_ORIGIN);
  url.searchParams.set('from', returnPath);

  return `${url.pathname}${url.search}`;
}
