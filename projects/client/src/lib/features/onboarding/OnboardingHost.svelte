<script lang="ts">
  import { onMount } from "svelte";
  import OnboardingSurfaces from "./OnboardingSurfaces.svelte";
  import { onboardingStateStore } from "./_internal/onboardingStateStore.ts";
  import { useOnboarding } from "./useOnboarding.ts";

  const onboarding = useOnboarding();
  const { active, isDrawerOpen, closeDrawer, setTrackerGlyph } = onboarding;

  onMount(() => {
    onboardingStateStore.next(onboarding);
    return () => onboardingStateStore.next(null);
  });
</script>

<OnboardingSurfaces {active} {isDrawerOpen} {closeDrawer} {setTrackerGlyph} />
