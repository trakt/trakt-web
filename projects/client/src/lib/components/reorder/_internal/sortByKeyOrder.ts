import type { ReorderableItem } from '../ReorderableItem.ts';

type SortByKeyOrderParams<T extends ReorderableItem> = {
  items: ReadonlyArray<T>;
  order: ReadonlyArray<string>;
};

/** Items in the given key order; keys missing from it keep their place at the end. */
export function sortByKeyOrder<T extends ReorderableItem>({
  items,
  order,
}: SortByKeyOrderParams<T>): T[] {
  const rank = (key: string) => {
    const index = order.indexOf(key);
    return index < 0 ? order.length : index;
  };

  return [...items].sort((a, b) => rank(a.key) - rank(b.key));
}
