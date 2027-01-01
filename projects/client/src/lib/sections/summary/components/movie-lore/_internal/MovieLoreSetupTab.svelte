<script lang="ts">
  import RecapSource from "../../_internal/RecapSource.svelte";
  import MovieLoreSetup from "../MovieLoreSetup.svelte";
  import MovieLoreWatchFirst from "./MovieLoreWatchFirst.svelte";
  import type { MovieLoreSetupTabProps } from "./MovieLoreSetupTabProps.ts";

  const { lore, titles, isHistoryLoading }: MovieLoreSetupTabProps = $props();
</script>

<div class="trakt-movie-lore-setup-tab">
  <MovieLoreSetup lines={lore.setup} />

  {#if lore.watchFirst}
    <MovieLoreWatchFirst
      watchFirst={lore.watchFirst}
      {titles}
      isLoading={isHistoryLoading}
    />
  {/if}

  {#if lore.attribution}
    <RecapSource attribution={lore.attribution} />
  {/if}
</div>

<style lang="scss">
  .trakt-movie-lore-setup-tab {
    display: flex;
    flex-direction: column;
    gap: var(--ni-28);
  }
</style>
