<script lang="ts">
  import { useRecommendedMode } from "$lib/features/recommendations/useRecommendedMode";
  import ListMetaInfo from "$lib/sections/components/ListMetaInfo.svelte";

  const { current, isAvailable } = useRecommendedMode();
</script>

{#if $isAvailable}
  <ListMetaInfo text={$current.text()} />
{/if}
