<script lang="ts">
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import type { LorePosterProps } from "./LorePosterProps.ts";

  const { src, width, radius, hasRing = false }: LorePosterProps = $props();
</script>

<span
  class="trakt-lore-poster"
  class:has-ring={hasRing}
  style:--lore-poster-width={width}
  style:--lore-poster-radius={radius}
  aria-hidden="true"
>
  {#if src}
    <CrossOriginImage {src} alt="" />
  {/if}
</span>

<style lang="scss">
  .trakt-lore-poster {
    flex-shrink: 0;
    width: var(--lore-poster-width);
    aspect-ratio: 2 / 3;
    border-radius: var(--lore-poster-radius);
    background-color: var(--purple-800);
    overflow: hidden;

    &.has-ring {
      box-shadow: 0 0 0 var(--border-thickness-s) var(--color-card-background);
    }

    :global(img) {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }
</style>
