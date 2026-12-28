<script lang="ts">
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag";
  import { useRecommendedMode } from "$lib/features/recommendations/useRecommendedMode";
  import RenderForFeature from "$lib/guards/RenderForFeature.svelte";
  import ListMetaInfo from "$lib/sections/components/ListMetaInfo.svelte";

  const { current } = useRecommendedMode();
</script>

<RenderForFeature
  flag={FeatureFlag.AnticipatedRecommendations}
  audience="director"
>
  {#snippet enabled()}
    <ListMetaInfo text={$current.text()} />
  {/snippet}
</RenderForFeature>
