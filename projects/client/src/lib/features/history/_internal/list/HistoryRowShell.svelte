<script lang="ts">
  import { whenInViewport } from "$lib/utils/actions/whenInViewport.ts";
  import type { Snippet } from "svelte";
  import type { HistoryLayout } from "../models/HistoryLayout.ts";

  const NEAR_VIEWPORT_MARGIN = "320px";

  const {
    layout,
    isInGroup = false,
    isStack = false,
    image,
    text,
    actions,
  }: {
    layout: HistoryLayout;
    isInGroup?: boolean;
    isStack?: boolean;
    image: Snippet;
    text: Snippet<[boolean]>;
    actions: Snippet<[boolean]>;
  } = $props();

  let isNear = $state(false);
</script>

<article
  class="history-list-row"
  data-layout={layout}
  data-grouped={isInGroup ? "true" : undefined}
  data-stack={isStack ? "true" : undefined}
  use:whenInViewport={{
    callback: () => (isNear = true),
    rootMargin: NEAR_VIEWPORT_MARGIN,
  }}
>
  <div class="history-list-row-image">
    {@render image()}
  </div>
  <div class="history-list-row-text">
    {@render text(isNear)}
  </div>
  <div class="history-list-row-actions">
    {@render actions(isNear)}
  </div>
</article>

<style lang="scss">
  .history-list-row {
    --row-image-width: var(--ni-200);
    --row-gap: var(--ni-20);
    --row-title-size: calc(17 * var(--ni-1));
    --row-subline-size: var(--font-size-text);
    --row-line-size: calc(13 * var(--ni-1));

    box-sizing: border-box;
    min-width: 0;
    padding-block: var(--ni-12);

    display: grid;
    grid-template-columns: var(--row-image-width) minmax(0, 1fr) auto;
    align-items: center;
    column-gap: var(--row-gap);

    border-bottom: var(--ni-1) solid var(--color-history-group-bar-background);

    &[data-grouped="true"] {
      --row-image-width: calc(178 * var(--ni-1));
    }

    &[data-layout="tablet"] {
      --row-image-width: var(--ni-168);

      &[data-grouped="true"] {
        --row-image-width: calc(150 * var(--ni-1));
      }
    }

    &[data-layout="phone"] {
      --row-image-width: var(--ni-120);
      --row-gap: var(--ni-10);
      --row-title-size: calc(15 * var(--ni-1));
      --row-subline-size: calc(12 * var(--ni-1));
      --row-line-size: calc(12 * var(--ni-1));

      grid-template-columns: var(--row-image-width) minmax(0, 1fr) calc(
          46 * var(--ni-1)
        );
      align-items: start;
      padding-block: var(--ni-10);

      &[data-grouped="true"] {
        --row-image-width: calc(108 * var(--ni-1));
      }

      &[data-stack="true"] {
        column-gap: var(--ni-18);
      }
    }
  }

  .history-list-row-text {
    display: flex;
    flex-direction: column;
    gap: var(--ni-4);
    min-width: 0;

    :global(.history-row-title) {
      margin: 0;
      font-size: var(--row-title-size);
      font-weight: 700;
      line-height: 1.3;
    }

    :global(.history-row-subline) {
      margin: 0;
      font-size: var(--row-subline-size);
      line-height: 1.4;
    }
  }

  .history-list-row[data-layout="phone"] :global(.history-row-cover-frame) {
    border-radius: var(--border-radius-s);
  }

  .history-list-row-actions {
    :global(.history-row-secondary-action svg) {
      width: var(--ni-20);
      height: var(--ni-20);
    }

    :global(.history-row-secondary-action .trakt-action-button) {
      color: var(--color-text-secondary);
    }

    :global(.history-row-comments) {
      justify-self: start;
    }

    :global(.history-row-comments .trakt-action-button) {
      justify-content: flex-start;
      gap: var(--ni-2);
      width: max-content;
      min-width: var(--button-size);
      padding-inline: var(--ni-10) var(--ni-6);
    }

    :global(.history-row-comments svg) {
      flex-shrink: 0;
    }

    :global(.history-row-note-action[data-has-note] .trakt-action-button) {
      color: var(--color-text-primary);
    }
  }

  .history-list-row-actions {
    display: grid;
    grid-template-columns:
      var(--ni-64) var(--ni-56) var(--ni-40) var(--ni-40)
      var(--ni-40);
    align-items: center;
    column-gap: var(--ni-6);
  }

  .history-list-row[data-stack="true"] .history-list-row-actions > :global(:first-child) {
    grid-column: 1 / 5;
    justify-self: end;
  }

  .history-list-row[data-layout="phone"] .history-list-row-actions {
    display: flex;
    flex-direction: column-reverse;
    align-items: center;
    justify-content: space-between;
    align-self: stretch;

    :global(.history-row-secondary-action) {
      display: none;
    }
  }
</style>
