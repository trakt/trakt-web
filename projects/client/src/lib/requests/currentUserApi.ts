import { api, type ApiParams, unauthorizedApi } from '$lib/requests/api.ts';
import { withQueryFetch } from './withQueryFetch.ts';

type CurrentUserApiParams = ApiParams & {
  slurm?: string;
  query?: Record<string, string | Nil>;
};

export function currentUserApi({
  slurm,
  query = {},
  fetch = globalThis.fetch,
  ...params
}: CurrentUserApiParams = {}) {
  if (!slurm) return api({ ...params, fetch: withQueryFetch(fetch, query) });

  return unauthorizedApi({
    environment: params.environment,
    fetch: withQueryFetch(fetch, { ...query, slurm }),
  });
}
