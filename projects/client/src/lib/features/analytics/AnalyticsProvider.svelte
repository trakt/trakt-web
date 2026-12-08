<script lang="ts">
  import { useUser } from "$lib/features/auth/stores/useUser";
  import { onDestroy } from "svelte";
  import { analyticsContextAccessors } from "./analyticsContextAccessors";
  import { createHalEngine } from "./_internal/createHalEngine";
  import { getUserAnalyticsData } from "./_internal/getUserAnalyticsData";

  const { children }: ChildrenProps = $props();

  const { user } = useUser();

  // Enriched here, not in `useTrack`: callers that record straight through
  // `useAnalytics` would otherwise carry no user context.
  const engine = createHalEngine({
    enrich: () => getUserAnalyticsData($user),
  });

  analyticsContextAccessors.set(engine);

  onDestroy(engine.destroy);
</script>

{@render children()}
