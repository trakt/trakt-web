import { EXCLUSION_PREFIX } from '$lib/features/filters/exclusionPrefix.ts';
import { FilterKey } from '$lib/features/filters/models/Filter.ts';

const UNRELEASED_STATUSES = [
  'upcoming',
  'in production',
  'post production',
  'planned',
  'rumored',
] as const;

export function toReleasedOnlyUrl(href: string): string {
  const url = new URL(href, 'https://trakt.tv');
  url.searchParams.set(
    FilterKey.Status,
    UNRELEASED_STATUSES.map((status) => `${EXCLUSION_PREFIX}${status}`).join(
      ',',
    ),
  );
  return `${url.pathname}${url.search}`;
}
