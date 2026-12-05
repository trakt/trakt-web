import type { ListItemNoteList } from '$lib/requests/models/ListItemNoteList.ts';

export type ListItemNoteTarget = {
  list: ListItemNoteList;
  itemId: number;
  title: string;
  notes: string | Nil;
  canEdit: boolean;
};
