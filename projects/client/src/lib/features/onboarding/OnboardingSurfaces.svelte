<script lang="ts">
  import OnboardingDrawer from "$lib/features/onboarding/OnboardingDrawer.svelte";
  import OnboardingTracker from "$lib/features/onboarding/OnboardingTracker.svelte";
  import type { OnboardingState } from "$lib/features/onboarding/models/OnboardingState.ts";

  const {
    active,
    isDrawerOpen,
    closeDrawer,
    setTrackerGlyph,
  }: Pick<
    OnboardingState,
    "active" | "isDrawerOpen" | "closeDrawer" | "setTrackerGlyph"
  > = $props();
</script>

{#if $active}
  <OnboardingTracker
    progress={$active.progress}
    trackedStepId={$active.trackedStepId}
    isDrawerOpen={$isDrawerOpen}
    onClear={$active.clearTracked}
    onUntrack={$active.untrack}
    onGlyph={setTrackerGlyph}
  />

  {#if $isDrawerOpen}
    <OnboardingDrawer
      active={$active}
      onClose={closeDrawer}
      onTrack={$active.track}
    />
  {/if}
{/if}
