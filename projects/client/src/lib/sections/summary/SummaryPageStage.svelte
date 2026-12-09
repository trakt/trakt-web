<script lang="ts">
  import { useQueryClient } from "$lib/features/query/_internal/queryClientContext.ts";
  import type { MediaType } from "$lib/requests/models/MediaType.ts";
  import type { Snippet } from "svelte";
  import { fade } from "svelte/transition";
  import SummaryPageSkeleton from "./SummaryPageSkeleton.svelte";
  import { summaryStageContext } from "./_internal/summaryStageContext.ts";
  import { waitForQueriesIdle } from "./_internal/waitForQueriesIdle.ts";

  /*
    The summary page is laid out in full before it is shown. As soon as the
    title's core data is in, the real page mounts - hidden and inert, under
    the placeholder - so every block can ask for its own data and settle into
    its final size out of sight. Once nothing is left loading the placeholder
    fades and the page is revealed once, already in place: nothing on it moves
    afterwards, because nothing it shows is still on its way. A title opened
    again with everything still cached shows at once, with no fade.
  */
  const {
    type,
    isLoaded,
    children,
  }: { type: MediaType; isLoaded: boolean; children: Snippet } = $props();

  const client = useQueryClient();
  let isRevealed = $state(false);
  let isInstant = $state(false);

  summaryStageContext.set({
    get isRevealed() {
      return isRevealed;
    },
  });

  $effect(() => {
    if (!isLoaded || isRevealed) return;
    return waitForQueriesIdle({
      client,
      onIdle: (hasWaited) => {
        isInstant = !hasWaited;
        isRevealed = true;
      },
    });
  });
</script>

<div
  class="trakt-summary-stage"
  data-revealed={isRevealed || undefined}
  data-instant={isInstant || undefined}
>
  {#if isLoaded}
    <div class="summary-stage-page" inert={!isRevealed} aria-busy={!isRevealed}>
      {@render children()}
    </div>
  {/if}

  {#if !isRevealed}
    <div
      class="summary-stage-placeholder"
      aria-hidden="true"
      out:fade={{ duration: isInstant ? 0 : 240 }}
    >
      <SummaryPageSkeleton {type} />
    </div>
  {/if}
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  /* The page and its placeholder share one cell, so swapping them moves nothing. */
  .trakt-summary-stage {
    display: grid;

    > * {
      grid-area: 1 / 1;
      min-width: 0;
    }
  }

  .summary-stage-page {
    display: flex;
    flex-direction: column;
    gap: var(--content-gap);

    opacity: 0;
  }

  .trakt-summary-stage[data-revealed] > .summary-stage-page {
    opacity: 1;
  }

  .trakt-summary-stage[data-revealed]:not([data-instant])
    > .summary-stage-page {
    transition: opacity var(--transition-spring-duration) ease-out;
  }

  /* Keeps the page tall while the title loads; phones show nothing yet. */
  .summary-stage-placeholder {
    align-self: start;
    z-index: 1;
    min-height: 100dvh;

    @include for-mobile {
      display: none;
    }
  }
</style>
