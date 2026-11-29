<script lang="ts">
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import type { LoreShow } from "$lib/requests/models/LoreShow.ts";
  import { fromRune } from "$lib/utils/store/fromRune.svelte.ts";
  import { useLoreShowEntry } from "../useLoreShowEntry.ts";
  import MovieLorePosterCard from "./MovieLorePosterCard.svelte";

  const { show, isWatched }: {
    show: LoreShow;
    isWatched: boolean;
  } = $props();

  const entry = useLoreShowEntry(fromRune(() => show.slug));
</script>

{#if $entry}
  <MovieLorePosterCard media={$entry} tone="must-watch" {isWatched} />
{:else}
  <span class="trakt-movie-lore-show-poster">
    <Skeleton
      width="var(--width-portrait-card)"
      height="calc(var(--height-portrait-card-cover) + var(--ni-64))"
      radius="var(--border-radius-m)"
    />
  </span>
{/if}

<style lang="scss">
  .trakt-movie-lore-show-poster {
    flex-shrink: 0;
  }
</style>
