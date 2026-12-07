import type { ReorderableItem } from '../ReorderableItem.ts';

export function itemOrderSignature(items: readonly ReorderableItem[]): string {
  return items.map((item) => item.key).join('|');
}
