<script lang="ts">
  import type { StoryTapZonesProps } from "./StoryTapZonesProps.ts";

  const { zones, onTap, onPressStart, onPressEnd }: StoryTapZonesProps =
    $props();
</script>

{#each zones as { zone, label, isPressed } (zone)}
  <button
    class="trakt-story-tap-zone"
    data-zone={zone}
    aria-label={label}
    aria-pressed={isPressed}
    onclick={(event) => onTap(zone, event)}
    onpointerdown={onPressStart}
    onpointerup={onPressEnd}
    onpointercancel={onPressEnd}
    onpointerleave={onPressEnd}
  ></button>
{/each}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-story-tap-zone {
    --tap-gutter: var(--story-tap-gutter, calc((100cqw - 100%) / 2));
    --tap-edge: 25%;

    position: absolute;
    inset-block: 0;
    z-index: var(--layer-floating);

    padding: 0;
    border: 0;
    background: transparent;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;

    @include for-touch {
      --tap-edge: 30%;
    }

    &[data-zone="previous"] {
      inset-inline-start: calc(-1 * var(--tap-gutter));
      width: calc(var(--tap-gutter) + var(--tap-edge));
    }

    &[data-zone="flip"] {
      inset-inline: var(--tap-edge);
    }

    &[data-zone="next"] {
      inset-inline-end: calc(-1 * var(--tap-gutter));
      width: calc(var(--tap-gutter) + var(--tap-edge));
    }

    &[data-zone="previous"] + &[data-zone="next"] {
      width: calc(var(--tap-gutter) + 100% - var(--tap-edge));
    }
  }
</style>
