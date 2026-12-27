<script lang="ts">
  import type { RichTextMention } from "$lib/components/rich-text/RichTextMention.ts";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";

  const { mention }: { mention: RichTextMention } = $props();
</script>

{#if mention.imageUrl}
  <span class="trakt-mention-image">
    <CrossOriginImage src={mention.imageUrl} alt="" />
  </span>
{/if}

<style>
  .trakt-mention-image {
    display: flex;
    flex-shrink: 0;
    width: var(--ni-24);
    height: var(--ni-24);
    border-radius: 50%;
    overflow: hidden;

    :global(img) {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: top;
    }
  }
</style>
