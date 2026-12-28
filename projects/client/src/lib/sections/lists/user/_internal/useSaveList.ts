import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import { useTrack } from '$lib/features/analytics/useTrack.ts';
import { defineMutation } from '$lib/features/query/defineMutation.ts';
import { useMutation } from '$lib/features/query/useMutation.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import type { ListPrivacy } from '$lib/requests/models/ListPrivacy.ts';
import { createListRequest } from '$lib/requests/queries/users/createListRequest.ts';
import type { SortDirection } from '../models/SortDirection.ts';
import { updateListRequest } from '$lib/requests/queries/users/updateListRequest.ts';

type SaveListProps = {
  name: string;
  description?: string;
  privacy: ListPrivacy;
  sortBy?: string;
  sortHow?: SortDirection;
};

type CreateListProps = {
  type: 'create';
};

type UpdateListProps = {
  type: 'update';
  listId: string;
};

type SavedList = {
  isSaved: boolean;
  listId?: number | Nil;
  slug?: string | Nil;
};

export type UseSaveListProps = CreateListProps | UpdateListProps;

async function saveRequest(
  props: UseSaveListProps & SaveListProps,
): Promise<SavedList> {
  const { type } = props;

  const payload = {
    userId: 'me',
    name: props.name,
    description: props.description,
    privacy: props.privacy,
  };

  switch (type) {
    case 'create': {
      const listId = await createListRequest(payload);
      return { isSaved: listId != null, listId };
    }
    case 'update': {
      const { isUpdated, slug } = await updateListRequest({
        ...payload,
        listId: props.listId,
        sortBy: props.sortBy,
        sortHow: props.sortHow,
      });
      return { isSaved: isUpdated, slug };
    }
  }
}

export function useSaveList(props: UseSaveListProps) {
  const isCreating = props.type === 'create';

  const { track } = useTrack(
    isCreating ? AnalyticsEvent.ListCreate : AnalyticsEvent.ListEdit,
  );

  const save = useMutation(
    defineMutation({
      key: `list:${props.type}`,
      request: (variables: SaveListProps) =>
        saveRequest({ ...props, ...variables }),
      invalidations: isCreating
        ? [InvalidateAction.List.Created]
        : [
            InvalidateAction.List.Edited,
            InvalidateAction.Listed('movie'),
            InvalidateAction.Listed('show'),
          ],
      hasFailed: ({ isSaved }) => !isSaved,
    }),
  );

  const saveList = async ({
    name,
    description,
    privacy,
    sortBy,
    sortHow,
  }: SaveListProps) => {
    const newName = name.trim();
    if (!newName) {
      return;
    }

    track();

    return await save.mutate({
      name: newName,
      description,
      privacy,
      sortBy,
      sortHow,
    });
  };

  return {
    isSaving: save.isPending,
    saveList,
  };
}
