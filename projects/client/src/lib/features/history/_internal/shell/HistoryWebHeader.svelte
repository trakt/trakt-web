<script lang="ts">
  import ListHeader from "$lib/components/lists/ListHeader.svelte";
  import type { Snippet } from "svelte";
  import HistoryFilterChips from "./HistoryFilterChips.svelte";
  import HistoryPanelButton from "./HistoryPanelButton.svelte";
  import HistoryStreakPill from "./HistoryStreakPill.svelte";
  import HistoryWeekSummary from "./HistoryWeekSummary.svelte";

  type HistoryWebHeaderProps = {
    title: string;
    summaryLabel: string | null;
    isToRate: boolean;
    toRateCount: number;
    onToRateChange: (isToRate: boolean) => void;
    isDrawerOpen: boolean;
    streakPillDays: number | null;
    groupToggle: Snippet;
    viewToggle: Snippet;
    onOpenDrawer: () => void;
  };

  const {
    title,
    summaryLabel,
    isToRate,
    toRateCount,
    onToRateChange,
    isDrawerOpen,
    streakPillDays,
    groupToggle,
    viewToggle,
    onOpenDrawer,
  }: HistoryWebHeaderProps = $props();
</script>

<div class="trakt-history-web-header">
  <ListHeader {title} headingLevel={1} filtersFit="row">
    {#snippet titleBadge()}
      {#if summaryLabel}
        <HistoryWeekSummary label={summaryLabel} />
      {/if}
    {/snippet}

    {#snippet filters()}
      <HistoryFilterChips {isToRate} {toRateCount} onChange={onToRateChange} />
    {/snippet}

    {#snippet actions()}
      {#if streakPillDays != null}
        <HistoryStreakPill days={streakPillDays} />
      {/if}
      {@render groupToggle()}
      {@render viewToggle()}
      {#if !isDrawerOpen}
        <HistoryPanelButton onOpen={onOpenDrawer} />
      {/if}
    {/snippet}
  </ListHeader>
</div>

<style lang="scss">
  .trakt-history-web-header {
    min-width: 0;

    :global(.trakt-list-inset-title) {
      margin-inline: 0;
    }
  }
</style>
