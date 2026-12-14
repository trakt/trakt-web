<script lang="ts">
  import { useUser } from "$lib/features/auth/stores/useUser";
  import { useLargeScreen } from "$lib/stores/css/useLargeScreen";
  import { isPWA } from "$lib/utils/devices/isPWA";
  import { onDestroy } from "svelte";
  import { analyticsContextAccessors } from "./analyticsContextAccessors";
  import { createHalEngine } from "./_internal/createHalEngine";
  import { getUserAnalyticsData } from "./_internal/getUserAnalyticsData";
  import { toAnalyticsSurface } from "./_internal/toAnalyticsSurface";
  import { toWindowWidthRange } from "./_internal/toWindowWidthRange";

  const { children }: ChildrenProps = $props();

  const { user } = useUser();
  const isLargeScreen = useLargeScreen();

  // Read once: a browser tab that goes fullscreen also matches `isPWA`.
  const isInstalled = isPWA();

  // Enriched here, not in `useTrack`: callers that record straight through
  // `useAnalytics` would otherwise carry no user context.
  const engine = createHalEngine({
    enrich: () => ({
      ...getUserAnalyticsData($user),
      surface: toAnalyticsSurface({
        isLargeScreen: $isLargeScreen,
        isInstalled,
      }),
      ...($isLargeScreen && {
        window_width: toWindowWidthRange(globalThis.innerWidth),
      }),
    }),
  });

  analyticsContextAccessors.set(engine);

  onDestroy(engine.destroy);
</script>

{@render children()}
