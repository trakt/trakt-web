<script lang="ts">
  import ShareButton from "$lib/components/buttons/share/ShareButton.svelte";
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag";
  import RenderForFeature from "$lib/guards/RenderForFeature.svelte";
  import type { ShareTarget } from "./ShareTarget";
  import { toShareTargetLink } from "./toShareTargetLink";

  type ShareActionProps = {
    target: ShareTarget;
    title: string;
    source: string;
    style?: "action" | "dropdown-item";
    size?: "small" | "normal";
  };

  const {
    target,
    title,
    source,
    style = "dropdown-item",
    size,
  }: ShareActionProps = $props();

  const link = $derived(toShareTargetLink(target));
</script>

<RenderForFeature flag={FeatureFlag.ShareEverywhere} audience="director">
  {#snippet enabled()}
    <ShareButton
      {title}
      {style}
      {size}
      urlOverride={link.url}
      image={link.image}
      source={{ id: source, type: target.type }}
    />
  {/snippet}
</RenderForFeature>
