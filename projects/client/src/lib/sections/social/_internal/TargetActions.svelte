<script lang="ts">
  import type { ShareTarget } from "$lib/requests/models/ShareTarget";
  import MarkAsWatchedAction from "$lib/sections/media-actions/mark-as-watched/MarkAsWatchedAction.svelte";
  import WatchlistAction from "$lib/sections/media-actions/watchlist/WatchlistAction.svelte";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import { toWatchlistMedia } from "./toWatchlistMedia";
  import { useWatchableMovie } from "./useWatchableMovie";

  const { target, title }: { target: ShareTarget; title: string } = $props();

  const listed = $derived(toWatchlistMedia(target));
  const movie = useWatchableMovie(fromRune(() => target));
</script>

{#if listed}
  <div class="trakt-target-actions">
    <WatchlistAction style="action" {title} {...listed} />
    {#if $movie}
      <MarkAsWatchedAction style="action" {title} type="movie" media={$movie} />
    {/if}
  </div>
{/if}

<style>
  .trakt-target-actions {
    display: flex;
    align-items: center;
    margin-inline-end: calc(-1 * var(--ni-8));
  }
</style>
