<script lang="ts">
  import { page } from "$app/state";
  import { useUser } from "$lib/features/auth/stores/useUser.ts";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import CalendarChunkSources from "$lib/features/calendar/_internal/CalendarChunkSources.svelte";
  import { calendarViewParam } from "$lib/features/calendar/_internal/calendarViewParam.ts";
  import { scrollToCalendarDay } from "$lib/features/calendar/_internal/scrollToCalendarDay.ts";
  import { useCalendarBoard } from "$lib/features/calendar/_internal/useCalendarBoard.ts";
  import { toMonthGridRange } from "$lib/features/calendar/_internal/toMonthGridRange.ts";
  import type { CalendarView } from "$lib/features/calendar/models/CalendarView.ts";
  import { getCalendarContext } from "$lib/features/calendar/context/getCalendarContext.ts";
  import type { DiscoverMode } from "$lib/features/filters/models/DiscoverMode.ts";
  import { useFilter } from "$lib/features/filters/useFilter.ts";
  import { toCalendarDayParts } from "$lib/features/calendar/_internal/toCalendarDayParts.ts";
  import { toCalendarWeekTitle } from "$lib/features/calendar/_internal/toCalendarWeekTitle.ts";
  import { getLocale } from "$lib/features/i18n/index.ts";
  import NavbarStateSetter from "$lib/sections/navbar/NavbarStateSetter.svelte";
  import { toRecentlyWatchedType } from "$lib/sections/lists/history/_internal/toRecentlyWatchedType.ts";
  import { useHistoryCalendar } from "$lib/sections/lists/stores/useHistoryCalendar.ts";
  import type { HistoryEntry } from "$lib/sections/lists/stores/models/HistoryEntry.ts";
  import { useMonthlyStats } from "$lib/sections/stats/_internal/useMonthlyStats.ts";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia.ts";
  import { getStartOfWeek } from "$lib/utils/date/getStartOfWeek.ts";
  import { fromRune } from "$lib/utils/store/fromRune.svelte.ts";
  import { addMonths } from "date-fns/addMonths";
  import { isBefore } from "date-fns/isBefore";
  import { isSameDay } from "date-fns/isSameDay";
  import { isSameMonth } from "date-fns/isSameMonth";
  import { startOfMonth } from "date-fns/startOfMonth";
  import { tick, untrack } from "svelte";
  import HistoryFilterChips from "./_internal/shell/HistoryFilterChips.svelte";
  import HistoryGroupToggle from "./_internal/shell/HistoryGroupToggle.svelte";
  import HistoryViewToggle from "./_internal/shell/HistoryViewToggle.svelte";
  import type { HistoryLayout } from "./_internal/models/HistoryLayout.ts";
  import type { HistoryRowActions } from "./_internal/list/HistoryRowActions.ts";
  import { useHistoryView } from "./_internal/useHistoryView.ts";
  import HistoryDrawer from "./_internal/shell/HistoryDrawer.svelte";
  import HistoryCompactHeader from "./_internal/shell/HistoryCompactHeader.svelte";
  import HistoryMonthView from "./_internal/shell/HistoryMonthView.svelte";
  import HistoryMonthCard from "./_internal/shell/HistoryMonthCard.svelte";
  import HistorySyncNotice from "./_internal/shell/HistorySyncNotice.svelte";
  import type { HistorySyncInfo } from "./_internal/shell/HistorySyncInfo.ts";
  import HistoryChangeDateHost from "./_internal/notes/HistoryChangeDateHost.svelte";
  import HistoryNoteEditorHost from "./_internal/notes/HistoryNoteEditorHost.svelte";
  import { historyPlayMenuContextAccessors } from "./_internal/notes/historyPlayMenuContextAccessors.ts";
  import { useHistoryNotes } from "./_internal/notes/useHistoryNotes.ts";
  import HistoryShareSheet from "./_internal/share/HistoryShareSheet.svelte";
  import HistoryTimeline from "./_internal/timeline/HistoryTimeline.svelte";
  import HistoryTopCards from "./_internal/shell/HistoryTopCards.svelte";
  import HistoryWebHeader from "./_internal/shell/HistoryWebHeader.svelte";
  import { filterUnratedPlays } from "./_internal/filterUnratedPlays.ts";
  import { isStreakAtRisk } from "./_internal/isStreakAtRisk.ts";
  import { toHistoryColumns } from "./_internal/toHistoryColumns.ts";
  import { summarizePlays } from "./_internal/summarizePlays.ts";
  import { toPlaysSummaryLabel } from "./_internal/toPlaysSummaryLabel.ts";
  import { toHistoryTimelineWeeks } from "./_internal/timeline/toHistoryTimelineWeeks.ts";
  import { useHistoryGrouping } from "./_internal/useHistoryGrouping.ts";
  import { useCurrentStreakDays } from "./_internal/shell/useCurrentStreakDays.ts";
  import { useHistoryDrawer } from "./_internal/useHistoryDrawer.ts";
  import { useHistoryLive } from "./_internal/useHistoryLive.ts";
  import { useHistoryToRate } from "./_internal/useHistoryToRate.ts";

  const {
    mode,
    syncId,
    syncInfo,
  }: { mode: DiscoverMode; syncId?: number; syncInfo?: HistorySyncInfo } =
    $props();

  const notes = useHistoryNotes();
  let noteEntry = $state<HistoryEntry | null>(null);
  let shareEntry = $state<HistoryEntry | null>(null);
  historyPlayMenuContextAccessors.set({
    editNote: (entry) => (noteEntry = entry),
    share: (entries) => (shareEntry = entries.at(0) ?? null),
  });

  const WEEKS_PER_STEP = 4;
  const EMPTY_WEEK_LIMIT = 52;
  const order = "reverse-chronological" as const;
  const now = new Date();

  const isDesktop = useMedia(WellKnownMediaQuery.desktop);
  const isPhone = useMedia(WellKnownMediaQuery.mobile);
  const layout = $derived.by((): HistoryLayout => {
    if ($isDesktop) return "web";
    return $isPhone ? "phone" : "tablet";
  });

  const { user } = useUser();
  const { filterMap } = useFilter();
  const { isOpen, open, close } = useHistoryDrawer();
  const {
    isActive: isToRate,
    setActive: setToRate,
    isRated,
  } = useHistoryToRate();
  const { isGrouped, setGrouped } = useHistoryGrouping();
  const { isList, setList } = useHistoryView();
  const live = useHistoryLive();
  const { track: trackDayJump } = useTrack(AnalyticsEvent.HistoryDayJump);

  const historyType = $derived(toRecentlyWatchedType(mode));
  const sourceKey = $derived(
    `${historyType}:${JSON.stringify($filterMap)}:${syncId}`,
  );

  const useSource = ({ start, days }: { start: Date; days: number }) =>
    useHistoryCalendar({
      start,
      days,
      type: historyType,
      filter: $filterMap,
      syncId,
    });

  const {
    board,
    sources,
    register,
    activeDate,
    next,
    previous,
    reset,
    goTo,
    loadMore,
    loadPrevious,
  } = useCalendarBoard<HistoryEntry>({
    order,
    weeksPerStep: WEEKS_PER_STEP,
    upperBound: getStartOfWeek(now, getLocale()),
    lowerBound: untrack(() => $user?.joinedAt) ?? undefined,
    emptyWeekLimit: EMPTY_WEEK_LIMIT,
    fingerprint: fromRune(() => sourceKey),
  });

  const periods = $derived($board.periods);
  const { visibleDate } = getCalendarContext();
  const selectedDate = $derived($visibleDate ?? $activeDate);

  const viewParam = $derived(calendarViewParam(page.url.searchParams));
  const calendarView = $derived<CalendarView>(viewParam.view ?? "day");
  const isMonthOnly = $derived(calendarView === "week");
  const monthRange = $derived(toMonthGridRange(selectedDate, getLocale()));

  const toRateCount = $derived(
    filterUnratedPlays(
      periods.flatMap((period) => period.calendar.flatMap((day) => day.items)),
      $isRated,
    ).length,
  );

  const { stats } = $derived(useMonthlyStats({ mode }));
  const streakCount = $derived($stats?.currentStreak ?? 0);
  const streakDays = $derived(useCurrentStreakDays({ mode }));

  const isDrawerOpen = $derived(layout === "web" && $isOpen);

  const columns = $derived(toHistoryColumns({ layout, isDrawerOpen }));

  const weeks = $derived(
    toHistoryTimelineWeeks({
      periods,
      isToRate: $isToRate,
      isRated: $isRated,
      hasLive: !!$live,
      now,
      locale: getLocale(),
    }),
  );

  const currentWeekStart = $derived(getStartOfWeek(now, getLocale()));
  const currentWeek = $derived(
    weeks.find((week) => isSameDay(week.start, currentWeekStart)),
  );
  const currentWeekTitle = $derived(
    toCalendarWeekTitle({
      start: currentWeekStart,
      today: now,
      locale: getLocale(),
    }),
  );
  const currentWeekSummary = $derived(
    currentWeek && currentWeek.summary.plays > 0
      ? toPlaysSummaryLabel(currentWeek.summary)
      : null,
  );

  const monthStart = $derived(monthRange.start.getTime());
  const monthSource = $derived(
    isMonthOnly
      ? useHistoryCalendar({
          start: new Date(monthStart),
          days: monthRange.days,
          type: historyType,
          filter: $filterMap,
          syncId,
        })
      : undefined,
  );
  const monthCalendar = $derived(monthSource?.calendar);
  const monthSummary = $derived(
    summarizePlays(
      ($monthCalendar ?? [])
        .filter((day) => isSameMonth(day.date, monthRange.reference))
        .flatMap((day) => day.items),
    ),
  );

  const headerTitle = $derived(
    isMonthOnly
      ? toCalendarDayParts(monthRange.reference, getLocale()).monthLong
      : currentWeekTitle,
  );
  const headerSummary = $derived.by(() => {
    if (!isMonthOnly) return currentWeekSummary;

    return monthSummary.plays > 0 ? toPlaysSummaryLabel(monthSummary) : null;
  });

  const playsToday = $derived(
    periods
      .flatMap((period) => period.calendar)
      .filter((day) => isSameDay(day.date, now))
      .reduce((total, day) => total + day.items.length, 0),
  );
  const streakPillDays = $derived(
    isStreakAtRisk({ streakCount, playsToday, isLive: !!$live })
      ? streakCount + 1
      : null,
  );

  const rowActions: HistoryRowActions = {
    noteFor: (entry) => $notes.get(entry.id)?.notes,
    onShare: (entry) => (shareEntry = entry),
    onEditNote: (entry) => (noteEntry = entry),
  };

  const timelineProps = $derived({
    periods,
    activeDate: $activeDate,
    isInitialLoad: $board.isInitialLoad,
    isLoadingAbove: $board.isLoadingAbove,
    isLoadingBelow: $board.isLoadingBelow,
    onLoadMore: loadMore,
    onLoadPrevious: loadPrevious,
    weeks,
    live: $live,
    isGrouped: $isGrouped,
    layout,
    isList: $isList,
    rowActions,
    compactActions,
    compactFilters,
    columns,
    now,
  });

  async function handleNavigation(action: () => void) {
    action();
    await tick();
    if (board.value.isInitialLoad) window.scrollTo({ top: 0 });
  }

  const goToMonth = (offset: number) =>
    goTo(
      addMonths(startOfMonth(monthRange.reference), offset),
      offset > 0 ? "next" : "previous",
    );

  const navigation = $derived(
    isMonthOnly
      ? {
          onNext: () => goToMonth(1),
          onPrevious: () => goToMonth(-1),
          onReset: reset,
        }
      : {
          onNext: () => handleNavigation(next),
          onPrevious: () => handleNavigation(previous),
          onReset: () => handleNavigation(reset),
        },
  );

  const toggleView = () => {
    viewParam.setView(isMonthOnly ? "day" : "week");
    window.scrollTo({ top: 0 });
  };

  const openDayFromMonth = async ({ date }: { date: Date }) => {
    viewParam.setView("day");
    await tick();
    jumpToDay({ date });
  };

  const jumpToDay = ({ date }: { date: Date }) => {
    trackDayJump({ source: "month-calendar" });
    if (scrollToCalendarDay(date)) return;

    handleNavigation(() =>
      goTo(date, isBefore(date, selectedDate) ? "previous" : "next"),
    );
  };
</script>

<NavbarStateSetter mode="minimal" hasFilters />

{#snippet monthCard()}
  <HistoryMonthCard
    {mode}
    {syncId}
    streakDays={$streakDays}
    {navigation}
    view={calendarView}
    onToggleView={toggleView}
    activeDate={selectedDate}
    maxDate={now}
    onSelectDay={isMonthOnly ? openDayFromMonth : jumpToDay}
  />
{/snippet}

{#snippet groupToggle()}
  <HistoryGroupToggle isGrouped={$isGrouped} onChange={setGrouped} />
{/snippet}

{#snippet viewToggle()}
  <HistoryViewToggle isList={$isList} onChange={setList} />
{/snippet}

{#snippet compactActions()}
  <div class="history-compact-actions">
    {#if layout === "tablet"}
      {@render groupToggle()}
    {/if}
    {@render viewToggle()}
  </div>
{/snippet}

{#snippet compactFilters()}
  <div class="history-compact-filters">
    <HistoryFilterChips
      isToRate={$isToRate}
      {toRateCount}
      onChange={setToRate}
    />
    {#if layout === "phone"}
      <HistoryGroupToggle
        isGrouped={$isGrouped}
        onChange={setGrouped}
        isShort
      />
    {/if}
  </div>
{/snippet}

{#snippet timeline()}
  {#if isMonthOnly}
    <HistoryMonthView
      {mode}
      {syncId}
      activeDate={selectedDate}
      onSelectDay={openDayFromMonth}
    />
  {:else}
    <HistoryTimeline {...timelineProps} />
  {/if}
{/snippet}

<div
  class="trakt-history-experience"
  data-layout={layout}
  class:has-drawer={isDrawerOpen}
>
  <div class="history-main">
    {#if syncInfo}
      <HistorySyncNotice info={syncInfo} />
    {/if}

    {#if layout === "web"}
      <HistoryWebHeader
        title={headerTitle}
        summaryLabel={headerSummary}
        isToRate={$isToRate}
        {toRateCount}
        onToRateChange={setToRate}
        {isDrawerOpen}
        {streakPillDays}
        {groupToggle}
        {viewToggle}
        onOpenDrawer={open}
      />
    {:else}
      <HistoryCompactHeader {layout} />
      <HistoryTopCards
        {layout}
        {monthCard}
        {streakCount}
        {now}
        isLive={!!$live}
      />
    {/if}

    <CalendarChunkSources
      sources={$sources}
      load={(chunk) => useSource({ start: chunk.start, days: chunk.days })}
      {register}
    />

    {@render timeline()}
  </div>

  {#if isDrawerOpen}
    <HistoryDrawer onClose={close} stats={$stats} {now} {monthCard} />
  {/if}
</div>

{#if noteEntry}
  <HistoryNoteEditorHost entry={noteEntry} onClose={() => (noteEntry = null)} />
{/if}
{#if shareEntry}
  <HistoryShareSheet
    entry={shareEntry}
    note={$notes.get(shareEntry.id)?.notes}
    onClose={() => (shareEntry = null)}
  />
{/if}
<HistoryChangeDateHost />

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-history-experience {
    --drawer-width: var(--ni-320);

    display: grid;
    grid-template-columns: minmax(0, 1fr);

    margin-inline: var(--layout-distance-side);

    &.has-drawer {
      grid-template-columns: minmax(0, 1fr) var(--drawer-width);
    }
  }

  .history-compact-actions {
    display: flex;
    align-items: center;
    gap: var(--gap-xs);
  }

  .history-compact-filters {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--gap-xs);
  }

  .history-main {
    display: flex;
    flex-direction: column;
    gap: var(--gap-m);

    min-width: 0;
    padding-top: var(--gap-m);
  }
</style>
