import { type ApiParams, rawApiFetch } from '$lib/requests/api.ts';
import type { ListItemNoteList } from '$lib/requests/models/ListItemNoteList.ts';
import { toListItemNotePath } from './_internal/toListItemNotePath.ts';

type UpdateListItemNoteParams = {
  list: ListItemNoteList;
  itemId: number;
  notes: string;
} & ApiParams;

export function updateListItemNoteRequest({
  fetch,
  list,
  itemId,
  notes,
}: UpdateListItemNoteParams): Promise<boolean> {
  return rawApiFetch({
    fetch,
    path: toListItemNotePath({ list, itemId }),
    init: {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ notes }),
    },
  }).then((response) => response.ok);
}
