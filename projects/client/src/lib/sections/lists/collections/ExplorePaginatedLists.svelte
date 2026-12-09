<script lang="ts">
  import PaginatedList from "$lib/components/lists/PaginatedList.svelte";
  import { useDiscover } from "$lib/features/filters/useDiscover";
  import { prominentListsQuery } from "$lib/requests/queries/lists/prominentListsQuery.ts";
  import { usePaginatedListQuery } from "$lib/sections/lists/stores/usePaginatedListQuery.ts";
  import UserList from "$lib/sections/lists/user/UserList.svelte";
  import { DEFAULT_LISTS_DRILL_SIZE } from "$lib/utils/constants";
  import { map } from "rxjs";
  import type { ExploreListsOption } from "./ExploreListsOption.ts";
  import { isSafeList } from "./isSafeList.ts";
  import { prominentListParams } from "./prominentListParams.ts";

  const {
    option,
  }: { option: Exclude<ExploreListsOption, "for-you"> } = $props();

  const { mode } = useDiscover();
</script>

<div class="trakt-paginated-lists">
  {#key option}
    <PaginatedList
      type={option}
      useList={() => {
        const { list, ...rest } = usePaginatedListQuery(
          prominentListsQuery({
            ...prominentListParams[option],
            limit: DEFAULT_LISTS_DRILL_SIZE,
          }),
        );

        return {
          ...rest,
          list: list.pipe(map(($list) => $list.filter(isSafeList))),
        };
      }}
    >
      {#snippet items(items)}
        {#each items as list (list.id)}
          <UserList {list} type={$mode} />
        {/each}
      {/snippet}
    </PaginatedList>
  {/key}
</div>

<style>
  .trakt-paginated-lists {
    display: contents;

    :global(.trakt-paginated-list) {
      display: flex;
      flex-direction: column;
      gap: var(--content-gap);
    }
  }
</style>
