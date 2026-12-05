import type { ListItemNoteTarget } from '$lib/features/notes/models/ListItemNoteTarget.ts';
import type { ListItem } from '$lib/requests/models/ListItem.ts';
import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';

type ListItemNoteTargetParams = {
  list: Pick<MediaListSummary, 'slug' | 'user'>;
  listedItem: Pick<ListItem, 'id' | 'notes'>;
  title: string;
  canEdit: boolean;
};

export function toListItemNoteTarget({
  list,
  listedItem,
  title,
  canEdit,
}: ListItemNoteTargetParams): ListItemNoteTarget | null {
  const userId = list.user?.slug;
  if (!userId) return null;

  return {
    list: { type: 'personal', userId, listId: list.slug },
    itemId: listedItem.id,
    title,
    notes: listedItem.notes,
    canEdit,
  };
}
