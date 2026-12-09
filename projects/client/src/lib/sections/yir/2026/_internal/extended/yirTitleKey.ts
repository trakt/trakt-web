import type { YirTitleRef } from './YirTitleRef.ts';

export function yirTitleKey({ type, id }: YirTitleRef): string {
  return `${type}:${id}`;
}
