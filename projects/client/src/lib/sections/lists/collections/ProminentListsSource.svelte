<script lang="ts">
  import { prominentListsQuery } from "$lib/requests/queries/lists/prominentListsQuery.ts";
  import { usePaginatedListQuery } from "$lib/sections/lists/stores/usePaginatedListQuery.ts";
  import type { MediaListSummary } from "$lib/requests/models/MediaListSummary.ts";

  const {
    sort,
    type,
    limit,
    onLists,
  }: {
    sort: "trending" | "popular";
    type: "official" | "personal";
    limit: number;
    onLists: (lists: ReadonlyArray<MediaListSummary>) => void;
  } = $props();

  const { list } = $derived(
    usePaginatedListQuery(prominentListsQuery({ sort, type, limit })),
  );

  $effect(() => onLists($list));
</script>
