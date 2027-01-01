<script lang="ts">
  import { fromRune } from "$lib/utils/store/fromRune.svelte.ts";
  import { untrack } from "svelte";
  import RecapSource from "../../_internal/RecapSource.svelte";
  import MovieLoreLocked from "../../movie-lore/MovieLoreLocked.svelte";
  import MovieLorePreviously from "../../movie-lore/MovieLorePreviously.svelte";
  import MovieLoreSetup from "../../movie-lore/MovieLoreSetup.svelte";
  import { toLoreShows } from "../../movie-lore/toLoreShows.ts";
  import { useLoreTitles } from "../../movie-lore/useLoreTitles.ts";
  import type { LoreRecapProps } from "./LoreRecapProps.ts";

  const {
    lore,
    media,
    onReveal,
  }: LoreRecapProps = $props();

  const loreTitles = useLoreTitles({
    lore$: fromRune(() => lore),
    shows: untrack(() => toLoreShows(lore)),
  });

  const lockedCount = $derived(lore.locked?.previously ?? 0);
</script>

<div class="trakt-lore-recap">
  <MovieLoreSetup lines={lore.setup} />

  {#if lore.previously.length > 0 || lore.previouslyShows.length > 0}
    <MovieLorePreviously
      previously={lore.previously}
      previouslyShows={lore.previouslyShows}
      {media}
      titleState={$loreTitles.titleState}
      {onReveal}
    />
  {/if}

  {#if lockedCount > 0}
    <MovieLoreLocked
      locked={{ lore: 0, previously: lockedCount }}
      hasEarlier={lore.earlier.length > 0}
      type={media.type}
    />
  {/if}

  {#if lore.attribution}
    <RecapSource attribution={lore.attribution} />
  {/if}
</div>

<style lang="scss">
  .trakt-lore-recap {
    display: flex;
    flex-direction: column;
    gap: var(--ni-28);
  }
</style>
