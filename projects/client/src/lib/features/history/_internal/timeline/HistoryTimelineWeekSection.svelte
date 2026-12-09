<script lang="ts">
  import { getLocale } from "$lib/features/i18n";
  import type { HistoryEntry } from "$lib/sections/lists/stores/models/HistoryEntry.ts";
  import ListLabel from "$lib/components/lists/ListLabel.svelte";
  import { toCalendarWeekTitle } from "$lib/features/calendar/_internal/toCalendarWeekTitle.ts";
  import type { Snippet } from "svelte";
  import type { HistoryLivePlay } from "../models/HistoryLivePlay.ts";
  import HistoryWeekSummary from "../shell/HistoryWeekSummary.svelte";
  import { toPlaysSummaryLabel } from "../toPlaysSummaryLabel.ts";
  import HistoryTimelineDaySection from "./HistoryTimelineDaySection.svelte";
  import type { HistoryLayout } from "../models/HistoryLayout.ts";
  import type { HistoryRowActions } from "../list/HistoryRowActions.ts";
  import type { OpenStacks } from "./openStacks.svelte.ts";
  import type { HistoryTimelineWeek } from "./models/HistoryTimelineWeek.ts";

  const {
    week,
    now,
    item,
    live,
    cardStyle,
    isGrouped,
    stacks,
    hasHeading,
    headingAction,
    headingFooter,
    isList,
    layout,
    columns,
    rowActions,
  }: {
    week: HistoryTimelineWeek;
    now: Date;
    item: Snippet<[HistoryEntry]>;
    live: HistoryLivePlay | Nil;
    cardStyle: "summary" | "cover";
    isGrouped: boolean;
    stacks: OpenStacks;
    hasHeading: boolean;
    headingAction?: Snippet;
    headingFooter?: Snippet;
    isList: boolean;
    layout: HistoryLayout;
    columns: number;
    rowActions: HistoryRowActions;
  } = $props();

  const title = $derived(
    toCalendarWeekTitle({ start: week.start, today: now, locale: getLocale() }),
  );

  const summaryLabel = $derived(
    week.summary.plays > 0 ? toPlaysSummaryLabel(week.summary) : null,
  );
</script>

<section class="history-week">
  {#if hasHeading}
    <header class="history-week-header" data-compact={headingFooter ? "true" : undefined}>
      <h2 class="history-week-title"><ListLabel {title} /></h2>
      {#if summaryLabel}
        <HistoryWeekSummary label={summaryLabel} />
      {/if}
      {#if headingAction}
        <div class="history-week-action">
          {@render headingAction()}
        </div>
      {/if}
      {#if headingFooter}
        <div class="history-week-footer">
          {@render headingFooter()}
        </div>
      {/if}
    </header>
  {/if}

  {#each week.days as day (day.key)}
    <HistoryTimelineDaySection
      {day}
      {item}
      {live}
      {cardStyle}
      {isGrouped}
      {stacks}
      {isList}
      {layout}
      {columns}
      {rowActions}
    />
  {/each}
</section>

<style>
  .history-week {
    display: flex;
    flex-direction: column;
    gap: var(--ni-24);
  }

  .history-week-header {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    column-gap: var(--gap-s);
  }

  .history-week-header[data-compact="true"] {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    row-gap: var(--gap-xs);

    .history-week-title,
    :global(.trakt-history-week-summary) {
      grid-column: 1;
    }

    .history-week-action {
      grid-column: 2;
      grid-row: 1 / span 2;
    }

    .history-week-footer {
      grid-column: 1 / -1;
      margin-block-start: 0;
    }
  }

  .history-week-title {
    margin: 0;
  }

  .history-week-action {
    margin-inline-start: auto;
  }

  .history-week-footer {
    flex-basis: 100%;
    margin-block-start: var(--gap-xs);
  }
</style>
