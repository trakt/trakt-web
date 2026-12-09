<script lang="ts" generics="T extends { key: string }, M">
  import GridList from "$lib/components/lists/grid-list/GridList.svelte";
  import PaginatedList from "$lib/components/lists/PaginatedList.svelte";
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag.ts";
  import { useFeatureFlag } from "$lib/features/feature-flag/useFeatureFlag.ts";
  import { useLargeScreenCards } from "$lib/features/large-screen-cards/useLargeScreenCards.ts";
  import { drilldownGrid } from "$lib/sections/lists/utils/drilldownGrid.ts";
  import type { DrilledMediaListProps } from "./MediaListProps";
  import SeeAllHeader from "./SeeAllHeader.svelte";

  const {
    type,
    filter,
    empty: externalEmpty,
    useList,
    actions,
    variant = "portrait",
    id,
    listActions,
    headerLabel,
    hasPageHeader = true,
    ...props
  }: DrilledMediaListProps<T, M> = $props();

  const { isEnabled } = useFeatureFlag();
  const isSeeAll3 = isEnabled(FeatureFlag.SeeAll3);

  const isLargeScreenCards = useLargeScreenCards();
  const grid = $derived(drilldownGrid($isLargeScreenCards, variant));
</script>

{#if $isSeeAll3 && hasPageHeader}
  <div class="trakt-drilled-media-list">
    <SeeAllHeader label={headerLabel} />
    {@render list()}
  </div>
{:else}
  {@render list()}
{/if}

{#snippet list()}
  <PaginatedList {type} {filter} {useList}>
    {#snippet items(items, isLoading)}
      <GridList
        {...props}
        {id}
        {actions}
        {items}
        {listActions}
        sizing={grid.sizing}
        --width-item={grid.itemWidth}
      >
        {#snippet empty()}
          {#if !isLoading}
            {@render externalEmpty?.()}
          {/if}
        {/snippet}
      </GridList>
    {/snippet}
  </PaginatedList>
{/snippet}

<style>
  .trakt-drilled-media-list {
    display: flex;
    flex-direction: column;
    gap: calc(var(--list-header-gap) + var(--ni-2));
  }
</style>
