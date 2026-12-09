<script lang="ts">
  import type { Snippet } from "svelte";
  import { hoverReveal } from "./hoverReveal.ts";
  import MediaHoverDetails from "./MediaHoverDetails.svelte";
  import type { MediaHoverCardProps } from "./MediaHoverCardProps.ts";

  const { children, ...details }: MediaHoverCardProps = $props();

  let isRevealed = $state(false);
  let hasIntent = $state(false);
  let coverArea = $state<HTMLElement>();
</script>

{#snippet veil(cover: Snippet)}
  <div
    class="hover-veil-cover"
    class:is-revealed={isRevealed}
    bind:this={coverArea}
  >
    {@render cover()}
    <MediaHoverDetails {...details} {isRevealed} isMounted={hasIntent} />
  </div>
{/snippet}

<div
  class="trakt-media-hover-veil"
  use:hoverReveal={{
    getTargets: () => [coverArea],
    onIntent: () => (hasIntent = true),
    onChange: (next) => (isRevealed = next),
  }}
>
  {@render children(veil)}
</div>

<style>
  .hover-veil-cover {
    --hover-veil-ease: cubic-bezier(0.2, 0.8, 0.2, 1);

    position: relative;

    :global(.trakt-card-cover-image) {
      transition:
        transform 160ms var(--hover-veil-ease),
        opacity calc(var(--transition-increment) * 2) ease-in-out;
    }

    &.is-revealed :global(.trakt-card-cover-image) {
      transform: scale(1.035);
      transition-duration: 480ms, calc(var(--transition-increment) * 2);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .hover-veil-cover :global(.trakt-card-cover-image) {
      transform: none !important;
      transition-duration: 1ms !important;
    }
  }
</style>
