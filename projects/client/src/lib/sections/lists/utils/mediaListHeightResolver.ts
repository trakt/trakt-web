import type { ListSize } from '$lib/components/lists/section-list/ListSize.ts';

const LIST_HEIGHTS = {
  default: {
    landscape: 'var(--height-landscape-list)',
    portrait: 'var(--height-poster-list)',
  },
  large: {
    landscape: 'var(--height-landscape-list-lg)',
    portrait: 'var(--height-poster-list-lg)',
  },
} as const;

export function mediaListHeightResolver(
  type: 'landscape' | 'portrait',
  size: ListSize = 'default',
) {
  return LIST_HEIGHTS[size][type];
}
