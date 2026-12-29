import type { ShareThreadItem } from '$lib/requests/models/ShareThreadItem.ts';

export function findFirstNewKey(
  oldestFirst: ReadonlyArray<ShareThreadItem>,
): string | null {
  return (
    oldestFirst.find(
      ({ direction, openedAt }) => direction === 'received' && openedAt == null,
    )?.key ?? null
  );
}
