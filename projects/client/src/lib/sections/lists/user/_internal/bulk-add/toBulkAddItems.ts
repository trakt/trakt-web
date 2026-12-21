import type { ListItem } from '$lib/requests/models/ListItem.ts';
import { dedupe } from '$lib/utils/array/dedupe.ts';
import type { BulkAddItem } from './BulkAddItem.ts';
import { toBulkAddItem } from './toBulkAddItem.ts';

export function toBulkAddItems(list: ListItem[]): BulkAddItem[] {
  return dedupe((item) => item.key, list.flatMap(toBulkAddItem));
}
