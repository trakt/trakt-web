<script lang="ts">
  import { browser } from "$app/environment";
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag";
  import RenderForFeature from "$lib/guards/RenderForFeature.svelte";
  import ShareImageItem from "./_internal/ShareImageItem.svelte";

  type ShareImageActionProps = {
    type: "movie" | "show";
    slug: string;
    title: string;
  };

  const { type, slug, title }: ShareImageActionProps = $props();

  const canShareFiles =
    browser &&
    Boolean(navigator.canShare) &&
    navigator.canShare({
      files: [new File([], "probe.png", { type: "image/png" })],
    });
</script>

{#if canShareFiles}
  <RenderForFeature flag={FeatureFlag.ShareEverywhere} audience="director">
    {#snippet enabled()}
      <ShareImageItem {type} {slug} {title} />
    {/snippet}
  </RenderForFeature>
{/if}
