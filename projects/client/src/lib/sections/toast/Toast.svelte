<script lang="ts">
  import { trackElementHeight } from "$lib/utils/actions/trackElementHeight.ts";
  import { fade } from "svelte/transition";
  import { useFooterHeight } from "./_internal/useFooterHeight";
  import { useScrollDistance } from "./_internal/useScrollDistance";

  const { children }: ChildrenProps = $props();
  const { distanceFromBottom } = useScrollDistance();
  const { footerHeight } = useFooterHeight();
</script>

<div
  class="trakt-toast"
  role="status"
  aria-live="polite"
  aria-atomic="true"
  style="--distance-from-bottom: {$distanceFromBottom}px; --footer-height: {$footerHeight}px"
  transition:fade={{ duration: 300 }}
  use:trackElementHeight={"--floating-toast-height"}
>
  {@render children()}
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-toast {
    --toast-padding: var(--ni-12);
    --toast-gap: var(--gap-m);
    --toast-bottom-distance: var(--ni-24);

    position: fixed;
    z-index: var(--layer-overlay);

    border-radius: var(--border-radius-l);

    box-sizing: border-box;
    padding: var(--toast-padding);

    width: min(var(--ni-480), 90dvw);

    bottom: max(
      var(--toast-bottom-distance),
      var(--footer-height) - var(--distance-from-bottom) +
        var(--toast-bottom-distance)
    );
    left: 50%;
    transform: translateX(-50%);

    display: flex;
    align-items: center;
    gap: var(--toast-gap);

    box-shadow: var(--shadow-raised);

    background-color: var(--color-toast-background);
    border: var(--border-thickness-xxs) solid var(--color-toast-border);

    transition: var(--transition-increment) ease-in-out;
    transition-property: padding, gap;

    backdrop-filter: blur(var(--ni-16));

    &:has(:global(.trakt-rate-now-container)) {
      @include for-tablet-lg {
        width: fit-content;
      }
      @include for-desktop {
        width: fit-content;
      }
    }

    &:has(> :global([data-surface="own"])) {
      padding: 0;
      border: none;
      background-color: transparent;
      box-shadow: none;
      backdrop-filter: none;
    }
  }
</style>
