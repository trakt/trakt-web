<script lang="ts">
  import FingerprintIcon from "$lib/components/icons/FingerprintIcon.svelte";
  import RecentIcon from "$lib/components/icons/RecentIcon.svelte";
  import Toggler from "$lib/components/toggles/Toggler.svelte";
  import { useRelatedMode } from "./useRelatedMode";

  const { current, options, isAvailable, onModeChange } = useRelatedMode();

  const togglerOptions = options.map((option) => ({
    ...option,
    icon: option.value === "personal" ? personalIcon : standardIcon,
  }));
</script>

{#snippet personalIcon()}
  <FingerprintIcon />
{/snippet}

{#snippet standardIcon()}
  <RecentIcon />
{/snippet}

{#if $isAvailable}
  <Toggler
    value={$current.value}
    options={togglerOptions}
    onChange={onModeChange}
  />
{/if}
