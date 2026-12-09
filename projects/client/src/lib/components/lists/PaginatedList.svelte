<script lang="ts" generics="T extends { key: string }, M">
  import LoadingIndicator from "$lib/components/icons/LoadingIndicator.svelte";
  import { useLazyLoader } from "$lib/sections/lists/drilldown/_internal/useLazyLoader";
  import { DEFAULT_DRILL_SIZE } from "$lib/utils/constants";
  import { resolveScrollTarget } from "./_internal/resolveScrollTarget";
  import type { PaginatedListProps } from "./models/PaginatedListProps";

  const {
    useList,
    type,
    filter,
    items,
    target = "default",
  }: PaginatedListProps<T, M> = $props();

  const { list, hasNextPage, isLoading, fetchNextPage } = $derived(
    useList({
      type,
      filter,
      limit: DEFAULT_DRILL_SIZE,
    }),
  );

  const loaderSize = $derived($list.length > 0 ? "small" : "large");

  const loadMore = () => {
    if ($hasNextPage && !$isLoading) {
      fetchNextPage();
    }
  };

  let listElement = $state<HTMLDivElement | null>(null);
  const parentElement = $derived<HTMLElement | Nil>(
    resolveScrollTarget({ target, element: listElement }),
  );

  const { observeDimension } = $derived(
    useLazyLoader({ loadMore, parent: parentElement }),
  );
</script>

<div bind:this={listElement} use:observeDimension class="trakt-paginated-list">
  {@render items($list, $isLoading)}
</div>

{#if $isLoading}
  <LoadingIndicator size={loaderSize} />
{/if}
