<script lang="ts">
  import { hasHoverStripScope } from "./_internal/hasHoverStripScope.ts";

  const { edge }: { edge: "start" | "end" } = $props();

  const isInScope = hasHoverStripScope();
</script>

{#if isInScope}
  <li class="trakt-hover-strip-edge" data-edge={edge} role="presentation"></li>
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-hover-strip-edge {
    display: none;
  }

  @include for-mouse {
    :global(
      .trakt-popup-menu-container
        .trakt-hover-strip-edge[data-edge="start"]
        ~ li:not(.trakt-hover-strip-edge[data-edge="end"] ~ li)
    ) {
      display: none;
    }
  }
</style>
