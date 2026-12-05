import type { ReorderableItem } from '$lib/components/reorder/ReorderableItem.ts';

export type ReorderableListItem = ReorderableItem & {
  listItemId: number;
  rank: number;
};
