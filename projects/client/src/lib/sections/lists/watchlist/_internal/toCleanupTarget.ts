import type { ListItem } from '$lib/requests/models/ListItem.ts';
import type { CleanupTarget } from './CleanupTarget.ts';

export function toCleanupTarget(item: ListItem): CleanupTarget | undefined {
  if (item.type !== 'movie' && item.type !== 'show') {
    return undefined;
  }

  return {
    type: item.type,
    id: item.entry.id,
    title: item.entry.title,
    notes: item.notes,
  };
}
