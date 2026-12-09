import type { CreateQueryOptions } from '$lib/features/query/types.ts';
import type { FetchQueryOptions, QueryClient } from '@tanstack/query-core';

type FetchYirQueryParams<T> = {
  client: QueryClient;
  options: CreateQueryOptions<T, Error>;
};

/**
 * One cached, awaitable read of a query, for fan-outs over a list of shows
 * where hooks cannot be called per item. A failed read resolves to null so
 * one bad show never blanks the whole tile.
 */
export function fetchYirQuery<T>({
  client,
  options,
}: FetchYirQueryParams<T>): Promise<T | null> {
  return client
    .fetchQuery(options as unknown as FetchQueryOptions<T>)
    .then((data) => data ?? null)
    .catch(() => null);
}
