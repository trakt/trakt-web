<script lang="ts">
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag.ts";
  import { useFeatureFlag } from "$lib/features/feature-flag/useFeatureFlag.ts";
  import type { MediaInputDefault } from "$lib/models/MediaInput.ts";
  import type { Snippet } from "svelte";
  import MediaHoverActions from "./_internal/MediaHoverActions.svelte";

  type MediaHoverStripProps = {
    media: MediaInputDefault;
    orientation?: "portrait" | "landscape";
    children: Snippet<[Snippet<[Snippet]>?, Snippet<[Snippet]>?]>;
  };

  const { media, orientation = "landscape", children }: MediaHoverStripProps =
    $props();

  const { isEnabled } = useFeatureFlag();
  const isActions = isEnabled(FeatureFlag.PosterHoverActions);
</script>

{#if $isActions}
  <MediaHoverActions {media} {orientation} {children} />
{:else}
  {@render children()}
{/if}
