import { clamp } from '$lib/utils/number/clamp.ts';
import type { ReorderableItem } from '../ReorderableItem.ts';

type MoveReorderableItemProps<T extends ReorderableItem> = {
  items: T[];
  key: string;
  targetIndex: number;
};

export function moveReorderableItem<T extends ReorderableItem>({
  items,
  key,
  targetIndex,
}: MoveReorderableItemProps<T>): T[] {
  const item = items.find((entry) => entry.key === key);

  if (item == null) {
    return items;
  }

  const withoutItem = items.filter((entry) => entry.key !== key);
  const index = clamp({ value: targetIndex, min: 0, max: withoutItem.length });

  return [...withoutItem.slice(0, index), item, ...withoutItem.slice(index)];
}
