import { type ApiParams, rawApiFetch } from '$lib/requests/api.ts';
import type { z } from 'zod';

type FetchOptionalJsonParams<TSchema extends z.ZodType> = {
  path: string;
  schema: TSchema;
  unavailable?: ReadonlyArray<number>;
} & Pick<ApiParams, 'fetch'>;

const NO_CONTENT_STATUS = 204;
const DEFAULT_UNAVAILABLE_STATUSES = [404];

export async function fetchOptionalJson<TSchema extends z.ZodType>({
  fetch,
  path,
  schema,
  unavailable = DEFAULT_UNAVAILABLE_STATUSES,
}: FetchOptionalJsonParams<TSchema>) {
  const response = await rawApiFetch({ fetch, path });

  if (
    response.status === NO_CONTENT_STATUS ||
    unavailable.includes(response.status)
  ) {
    return { body: undefined, status: NO_CONTENT_STATUS };
  }

  if (!response.ok) {
    return { body: undefined, status: response.status };
  }

  return {
    body: schema.parse(await response.json()),
    status: 200,
  };
}
