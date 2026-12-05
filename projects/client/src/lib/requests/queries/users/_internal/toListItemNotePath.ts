import type { ListItemNoteList } from '$lib/requests/models/ListItemNoteList.ts';

type ListItemNotePathParams = {
  list: ListItemNoteList;
  itemId: number;
};

export function toListItemNotePath({
  list,
  itemId,
}: ListItemNotePathParams): string {
  if (list.type !== 'personal') {
    return `/sync/${list.type}/${itemId}`;
  }

  const userId = encodeURIComponent(list.userId);
  const listId = encodeURIComponent(`${list.listId}`);

  return `/users/${userId}/lists/${listId}/items/${itemId}`;
}
