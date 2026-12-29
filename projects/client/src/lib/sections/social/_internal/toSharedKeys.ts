import type { ShareThreadItem } from '$lib/requests/models/ShareThreadItem.ts';

export function toSharedKeys(
  items: ReadonlyArray<ShareThreadItem>,
): ReadonlySet<string> {
  return new Set(
    items.flatMap(({ target }) =>
      target.type === 'movie' || target.type === 'show'
        ? [`${target.type}-${target.id}`]
        : [],
    ),
  );
}
