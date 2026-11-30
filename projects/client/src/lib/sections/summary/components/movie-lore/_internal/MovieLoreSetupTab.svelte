<script lang="ts">
  import type { MovieLore } from "$lib/requests/models/MovieLore.ts";
  import RecapSource from "../../_internal/RecapSource.svelte";
  import MovieLoreSetup from "./MovieLoreSetup.svelte";
  import MovieLoreWatchFirst from "./MovieLoreWatchFirst.svelte";
  import type { toLoreTitles } from "./toLoreTitles.ts";

  const { lore, titles, isHistoryLoading }: {
    lore: MovieLore;
    titles: ReturnType<typeof toLoreTitles>;
    isHistoryLoading: boolean;
  } = $props();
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
