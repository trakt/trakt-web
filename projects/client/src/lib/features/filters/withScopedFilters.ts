import { FILTER_KEYS } from './filterKeys.ts';

type WithScopedFiltersProps = {
  url: URL;
  filters: Record<string, string>;
};

export function withScopedFilters({
  url,
  filters,
}: WithScopedFiltersProps): URL {
  const scoped = new URL(url);
  FILTER_KEYS.forEach((key) => scoped.searchParams.delete(key));
  Object.entries(filters).forEach(([key, value]) =>
    scoped.searchParams.set(key, value),
  );

  return scoped;
}
