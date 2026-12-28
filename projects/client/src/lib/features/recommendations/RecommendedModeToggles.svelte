<script lang="ts">
  import HourglassIcon from "$lib/components/icons/HourglassIcon.svelte";
  import PlayIcon from "$lib/components/icons/PlayIcon.svelte";
  import Toggler from "$lib/components/toggles/Toggler.svelte";
  import { useRecommendedMode } from "./useRecommendedMode";

  const { current, options, isAvailable, onModeChange } = useRecommendedMode();

  const togglerOptions = options.map((option) => ({
    ...option,
    icon: option.value === "out-now" ? outNowIcon : comingSoonIcon,
  }));
</script>

{#snippet outNowIcon()}
  <PlayIcon />
{/snippet}

{#snippet comingSoonIcon()}
  <HourglassIcon />
{/snippet}

{#if $isAvailable}
  <Toggler
    value={$current.value}
    options={togglerOptions}
    onChange={onModeChange}
  />
{/if}
