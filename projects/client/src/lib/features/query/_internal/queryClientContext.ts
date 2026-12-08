import type { QueryClient } from '@tanstack/query-core';
import { defineContext } from '$lib/utils/context/defineContext.ts';

const queryClientContext = defineContext<QueryClient>();

export function setQueryClient(client: QueryClient): QueryClient {
  return queryClientContext.set(client);
}

export function useQueryClient(): QueryClient {
  return queryClientContext.get();
}
