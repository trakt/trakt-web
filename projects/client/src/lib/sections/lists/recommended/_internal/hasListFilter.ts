import type { FilterParams } from '$lib/requests/models/FilterParams.ts';

export const hasListFilter = ({ filter }: FilterParams) =>
  Object.keys(filter ?? {}).some((key) => key !== 'watch_window');
