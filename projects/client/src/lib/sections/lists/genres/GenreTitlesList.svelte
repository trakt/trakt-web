<script lang="ts">
  import type { DiscoverMode } from "$lib/features/filters/models/DiscoverMode.ts";
  import PopularPaginatedList from "$lib/sections/lists/popular/PopularPaginatedList.svelte";
  import TrendingPaginatedList from "$lib/sections/lists/trending/TrendingPaginatedList.svelte";
  import FilterSidebar from "$lib/sections/navbar/components/filter/FilterSidebar.svelte";
  import { ListTarget } from "$lib/sections/smart-lists/models/ListTarget.ts";

  const {
    sort,
    type,
    isDocked,
    onUndock,
  }: {
    sort: "trending" | "popular";
    type: DiscoverMode;
    isDocked: boolean;
    onUndock: () => void;
  } = $props();
</script>

<div class="trakt-genre-titles-list" class:is-docked={isDocked}>
  <div class="genre-titles">
    {#if sort === "popular"}
      <PopularPaginatedList {type} />
    {:else}
      <TrendingPaginatedList {type} />
    {/if}
  </div>

  {#if isDocked}
    <FilterSidebar
      isDocked
      onClose={onUndock}
      smartListTarget={sort === "popular"
        ? ListTarget.Popular
        : ListTarget.Trending}
    />
  {/if}
</div>

<style>
  .trakt-genre-titles-list {
    display: grid;
    grid-template-columns: 1fr;

    &.is-docked {
      grid-template-columns: 1fr var(--ni-380);
    }
  }

  .genre-titles {
    min-width: 0;
  }
</style>
