<script lang="ts">
  import ListIcon from "$lib/components/icons/mobile/ListIcon.svelte";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import { MEDIA_POSTER_PLACEHOLDER } from "$lib/utils/assets";
  import type { ShareTargetView } from "./ShareTargetView";

  const { view }: { view: ShareTargetView } = $props();
</script>

<div class="trakt-share-target-cover" data-kind={view.kind}>
  {#if view.image}
    <CrossOriginImage
      src={view.image}
      alt=""
      fallback={MEDIA_POSTER_PLACEHOLDER}
    />
  {:else}
    <ListIcon />
  {/if}
</div>

<style>
  .trakt-share-target-cover {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;

    width: var(--share-cover-width, var(--ni-48));
    aspect-ratio: 2 / 3;
    overflow: hidden;
    border-radius: var(--share-cover-radius, var(--border-radius-s));

    background-color: var(--share-cover-background, var(--color-background));

    :global(img) {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    :global(svg) {
      width: var(--ni-24);
      height: var(--ni-24);
    }
  }
</style>
