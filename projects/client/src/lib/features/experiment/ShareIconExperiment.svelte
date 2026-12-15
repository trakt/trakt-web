<script lang="ts">
  import ShareArrowIcon from "$lib/components/icons/ShareArrowIcon.svelte";
  import ShareIcon from "$lib/components/icons/ShareIcon.svelte";
  import { Experiment } from "./models/Experiment";
  import { useExperiment } from "./useExperiment";

  const { size = "default" }: { size?: "default" | "small" } = $props();

  const { variant } = useExperiment(Experiment.ShareIcon);
</script>

{#if $variant === "test"}
  <ShareArrowIcon {size} />
{:else}
  <ShareIcon {size} />
{/if}
