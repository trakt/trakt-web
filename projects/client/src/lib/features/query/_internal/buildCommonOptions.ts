import type { ApiParams } from '$lib/requests/api.ts';
import { retryUnlessRateLimited } from '$lib/utils/retry/retryUnlessRateLimited.ts';

export function buildCommonOptions<TRequestParams extends ApiParams>(
  params: {
    ttl: number | Nil;
    refetchOnWindowFocus?: boolean;
    refetchInterval?: number;
    retry?: number;
    enabled?: (params: TRequestParams) => boolean;
  },
  requestParams: TRequestParams,
) {
  return {
    staleTime: params.ttl == null ? undefined : params.ttl,
    refetchOnWindowFocus: params.refetchOnWindowFocus,
    refetchInterval: params.refetchInterval,
    // Left out when unset: an explicit undefined would shadow the client's
    // default retry, rate-limit guard included.
    ...(params.retry == null
      ? {}
      : { retry: retryUnlessRateLimited(params.retry) }),
    enabled: params.enabled?.(requestParams) ?? true,
  };
}
