<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import type { Snippet } from "svelte";

  const {
    src,
    fallback,
    alt,
    href,
    layers,
    badge,
  }: {
    src: string;
    fallback?: string;
    alt: string;
    href: string;
    layers?: Snippet;
    badge?: Snippet;
  } = $props();
</script>

<div class="history-row-cover">
  {@render layers?.()}

  <Link {href} focusable={false} underline="none">
    <span class="history-row-cover-frame">
      <CrossOriginImage
        classList="history-row-cover-image"
        animate={false}
        {src}
        {fallback}
        {alt}
      />
    </span>
  </Link>

  {#if badge}
    <div class="history-row-cover-badge">
      {@render badge()}
    </div>
  {/if}
</div>

<style>
  .history-row-cover {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 9;

    :global(a) {
      display: block;
      height: 100%;
    }
  }

  .history-row-cover-badge {
    position: absolute;
    inset-block-start: var(--ni-12);
    inset-inline-start: var(--ni-12);
    pointer-events: none;
  }

  .history-row-cover-frame {
    position: relative;
    display: block;
    width: 100%;
    height: 100%;
    overflow: hidden;

    border-radius: var(--border-radius-m);
    background-color: var(--color-card-background);

    :global(img.history-row-cover-image) {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: top;
    }
  }

</style>
