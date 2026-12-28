<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
  import { defineMutation } from "$lib/features/query/defineMutation.ts";
  import { useMutation } from "$lib/features/query/useMutation.ts";
  import { InvalidateAction } from "$lib/requests/models/InvalidateAction.ts";
  import { reorderUserListsRequest } from "$lib/requests/queries/users/reorderUserListsRequest.ts";
  import type { ReorderableListItem } from "./models/ReorderableListItem.ts";
  import ReorderDrawer from "./ReorderDrawer.svelte";
  import { listItemRankIds } from "./reorderListItems.ts";
  import { useReorderUserLists } from "./useReorderUserLists.ts";

  const {
    slug,
    title,
    onClose,
  }: {
    slug: string;
    title: string;
    onClose: () => void;
  } = $props();

  const { list, isLoading } = $derived(useReorderUserLists(slug));

  async function requestReorder(items: ReorderableListItem[]) {
    return reorderUserListsRequest({
      userId: slug,
      rank: listItemRankIds(items),
    });
  }

  const reorder = useMutation(
    defineMutation({
      key: "list:reorder-lists",
      request: requestReorder,
      invalidations: [InvalidateAction.List.Edited],
    }),
  );
</script>

<ReorderDrawer
  {title}
  items={$list ?? []}
  isLoading={$isLoading}
  onApply={reorder.mutate}
  posterAlt={(item) => m.image_alt_list_preview_poster({ title: item.title })}
  {onClose}
/>
