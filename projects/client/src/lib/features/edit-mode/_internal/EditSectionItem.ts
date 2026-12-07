import type { ReorderableItem } from '$lib/components/reorder/ReorderableItem.ts';

export type EditSectionItem = ReorderableItem & {
  orderId?: string;
};
