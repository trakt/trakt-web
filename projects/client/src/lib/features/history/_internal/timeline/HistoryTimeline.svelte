<script lang="ts">
  import type { CalendarPeriod } from "$lib/features/calendar/models/CalendarPeriod.ts";
  import CalendarBoardLayout from "$lib/features/calendar/_internal/CalendarBoardLayout.svelte";
  import { calendarDateParam } from "$lib/features/calendar/_internal/calendarDateParam.ts";
  import { getLocale } from "$lib/features/i18n";
  import { useLargeScreenCards } from "$lib/features/large-screen-cards/useLargeScreenCards.ts";
  import type { HistoryEntry } from "$lib/sections/lists/stores/models/HistoryEntry.ts";
  import type { HistoryLivePlay } from "../models/HistoryLivePlay.ts";
  import { getStartOfWeek } from "$lib/utils/date/getStartOfWeek.ts";
  import { isSameDay } from "date-fns/isSameDay";
  import type { Snippet } from "svelte";
  import HistoryListRow from "../list/HistoryListRow.svelte";
  import type { HistoryRowActions } from "../list/HistoryRowActions.ts";
  import type { HistoryLayout } from "../models/HistoryLayout.ts";
  import HistoryTimelineCard from "./HistoryTimelineCard.svelte";
  import HistoryTimelineWeekSection from "./HistoryTimelineWeekSection.svelte";
  import type { HistoryTimelineWeek } from "./models/HistoryTimelineWeek.ts";
  import { openStacks } from "./openStacks.svelte.ts";

  type HistoryTimelineProps = {
    periods: ReadonlyArray<CalendarPeriod<HistoryEntry>>;
    activeDate: Date;
    isInitialLoad: boolean;
    isLoadingAbove: boolean;
    isLoadingBelow: boolean;
    onLoadMore: () => void;
    onLoadPrevious: () => boolean;
    weeks: ReadonlyArray<HistoryTimelineWeek>;
    live: HistoryLivePlay | Nil;
    isGrouped: boolean;
    layout: HistoryLayout;
    isList: boolean;
    rowActions: HistoryRowActions;
    compactActions: Snippet;
    compactFilters: Snippet;
    columns: 2 | 3 | 4 | 5;
    now: Date;
  };

  const {
    periods,
    activeDate,
    isInitialLoad,
    isLoadingAbove,
    isLoadingBelow,
    onLoadMore,
    onLoadPrevious,
    weeks,
    live,
    isGrouped,
    layout,
    isList,
    rowActions,
    compactActions,
    compactFilters,
    columns,
    now,
  }: HistoryTimelineProps = $props();

  const skipInitialScroll = !calendarDateParam().date;
  const isLargeScreenCards = useLargeScreenCards();
  const cardStyle = $derived($isLargeScreenCards ? "summary" : "cover");

  const stacks = openStacks();
  const currentWeekStart = $derived(getStartOfWeek(now, getLocale()));
  const firstWeekKey = $derived(weeks.at(0)?.key);

  const hasHeading = (week: HistoryTimelineWeek) =>
    layout !== "web" || !isSameDay(week.start, currentWeekStart);

  const periodKeys = $derived(new Set(periods.map((period) => period.key)));
  const detachedWeeks = $derived(
    weeks.filter((week) => !periodKeys.has(week.key)),
  );
  const weeksByKey = $derived(new Map(weeks.map((week) => [week.key, week])));
</script>

{#snippet item(entry: HistoryEntry)}
  {#if isList}
    <HistoryListRow
      {entry}
      {layout}
      note={rowActions.noteFor(entry)}
      onShare={rowActions.onShare}
      onEditNote={rowActions.onEditNote}
      menu={rowActions.menu}
    />
  {:else}
    <HistoryTimelineCard {entry} style={cardStyle} />
  {/if}
{/snippet}

{#snippet week(model: (typeof weeks)[number])}
  <HistoryTimelineWeekSection
    week={model}
    {now}
    {item}
    {live}
    {cardStyle}
    {isGrouped}
    {stacks}
    hasHeading={hasHeading(model)}
    headingAction={layout !== "web" && model.key === firstWeekKey
      ? compactActions
      : undefined}
    headingFooter={layout !== "web" && model.key === firstWeekKey
      ? compactFilters
      : undefined}
    {isList}
    {layout}
    {columns}
    {rowActions}
  />
{/snippet}

{#snippet period(model: CalendarPeriod<HistoryEntry>)}
  {@const match = weeksByKey.get(model.key)}
  {#if match}
    {@render week(match)}
  {/if}
{/snippet}

<div
  class="trakt-history-timeline"
  style:--history-columns={columns}
>
  {#each detachedWeeks as model (model.key)}
    {@render week(model)}
  {/each}

  <CalendarBoardLayout
    {activeDate}
    isLoading={isLoadingBelow}
    {isInitialLoad}
    {isLoadingAbove}
    {skipInitialScroll}
    {onLoadMore}
    {onLoadPrevious}
    {periods}
    order="reverse-chronological"
    {item}
    {period}
  />
</div>

<style>
  .trakt-history-timeline {
    display: flex;
    flex-direction: column;
    gap: var(--ni-44);

    :global(.trakt-calendar-board-layout) {
      gap: var(--ni-44);
    }
  }
</style>
