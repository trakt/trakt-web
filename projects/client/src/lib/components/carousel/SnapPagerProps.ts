import type { Snippet } from 'svelte';

export type SnapPagerProps<T> = {
  items: ReadonlyArray<T>;
  item: Snippet<[T, number]>;
  pageLabel: (page: number) => string;
};
