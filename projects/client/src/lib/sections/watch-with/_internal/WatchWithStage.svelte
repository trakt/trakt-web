<script lang="ts">
  import { fade } from "svelte/transition";
  import { whenPicturesLoaded } from "./whenPicturesLoaded.ts";
  import WatchWithResults from "./WatchWithResults.svelte";
  import type { WatchWithRequest } from "./WatchWithRequest.ts";

  const {
    wantedKey,
    request,
    pickerHref,
  }: { wantedKey: string; request: WatchWithRequest; pickerHref: string } =
    $props();

  const SWAP_DURATION = 150;

  let shown = $state.raw<WatchWithRequest>();
  const elements = $state<Record<string, HTMLElement | undefined>>({});

  const boards = $derived(
    shown && shown.key !== request.key ? [shown, request] : [request],
  );

  const show = async (board: WatchWithRequest) => {
    const element = elements[board.key];
    if (shown && element) await whenPicturesLoaded(element);
    if (board.key === request.key) shown = board;
  };
</script>

<div class="trakt-watch-with-stage">
  {#each boards as board (board.key)}
    {@const isWaiting = shown != null && board.key !== shown.key}
    {@const isStale = board.key !== wantedKey}
    <div
      class="stage-board"
      class:is-waiting={isWaiting}
      class:is-stale={isStale}
      inert={isWaiting || isStale}
      aria-busy={isWaiting || isStale}
      bind:this={elements[board.key]}
      out:fade={{ duration: SWAP_DURATION }}
    >
      <WatchWithResults
        friends={board.friends}
        type={board.type}
        {pickerHref}
        onSettled={() => show(board)}
      />
    </div>
  {/each}
</div>

<style>
  .trakt-watch-with-stage {
    flex: 1;
    display: grid;

    .stage-board {
      grid-area: 1 / 1;

      display: flex;
      flex-direction: column;
      min-width: 0;

      transition: opacity var(--transition-increment) ease-in-out;

      &.is-stale {
        opacity: 0.5;
      }

      &.is-waiting {
        opacity: 0;
      }
    }
  }
</style>
