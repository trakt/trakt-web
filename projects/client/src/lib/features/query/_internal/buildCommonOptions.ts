import type { ApiParams } from '$lib/requests/api.ts';

type Ttl<TData> = number | Nil | ((data: TData | Nil) => number);

function toStaleTime<TData>(ttl: Ttl<TData>) {
  if (typeof ttl !== 'function') return ttl ?? undefined;

  return ({ state }: { state: { data: unknown } }) =>
    ttl(state.data as TData | Nil);
}

export function buildCommonOptions<TRequestParams extends ApiParams, TData>(
  params: {
    ttl: Ttl<TData>;
    refetchOnWindowFocus?: boolean;
    refetchInterval?: number;
    retry?: number;
    enabled?: (params: TRequestParams) => boolean;
  },
  requestParams: TRequestParams,
) {
  return {
    staleTime: toStaleTime(params.ttl),
    refetchOnWindowFocus: params.refetchOnWindowFocus,
    refetchInterval: params.refetchInterval,
    retry: params.retry,
    enabled: params.enabled?.(requestParams) ?? true,
  };
}
