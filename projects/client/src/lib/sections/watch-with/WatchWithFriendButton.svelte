<script lang="ts">
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag.ts";
  import RenderForFeature from "$lib/guards/RenderForFeature.svelte";
  import WatchWithFriendLink from "./_internal/WatchWithFriendLink.svelte";

  const { slug }: { slug: string } = $props();
</script>

<RenderForFeature flag={FeatureFlag.WatchWith}>
  {#snippet enabled()}
    <WatchWithFriendLink {slug} />
  {/snippet}
</RenderForFeature>
