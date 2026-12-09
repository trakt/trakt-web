<script lang="ts">
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import StreakHistoryLink from "./StreakHistoryLink.svelte";

  const { isLinkDisabled }: { isLinkDisabled: boolean } = $props();

  const { track } = useTrack(AnalyticsEvent.Drilldown);
  const trackHistory = () => track({ source: "stats", type: "streak-history" });
</script>

<div class="trakt-streak-section-header">
  <span class="streak-section-title">{m.list_title_streak()}</span>
  <StreakHistoryLink disabled={isLinkDisabled} onclick={trackHistory} />
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-streak-section-header {
    min-height: var(--ni-40);

    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--gap-s);
  }

  .streak-section-title {
    @include label;
    color: var(--color-text-primary);
  }
</style>
