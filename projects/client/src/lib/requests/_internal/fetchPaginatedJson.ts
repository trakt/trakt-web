import { type ApiParams, rawApiFetch } from '$lib/requests/api.ts';
import type { LimitParams } from '$lib/requests/models/LimitParams.ts';
import type { z } from 'zod';

type FetchPaginatedJsonParams<TSchema extends z.ZodType> = {
  path: string;
  page: number;
  schema: TSchema;
  unavailable?: ReadonlyArray<number>;
} & LimitParams &
  Pick<ApiParams, 'fetch'>;

export async function fetchPaginatedJson<TSchema extends z.ZodType>({
  fetch,
  path,
  page,
  limit,
  schema,
  unavailable = [],
}: FetchPaginatedJsonParams<TSchema>) {
  const response = await rawApiFetch({
    fetch,
    path: `${path}?${new URLSearchParams({
      page: String(page),
      limit: String(limit),
    })}`,
  });
  const { headers } = response;

  if (unavailable.includes(response.status)) {
    return { status: 200, headers, body: undefined };
  }

  if (!response.ok) {
    throw new Error(`Request failed: ${path} (${response.status})`);
  }

  return {
    status: 200,
    headers,
    body: schema.parse(await response.json()) as z.infer<TSchema>,
  };
}
