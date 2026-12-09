<script lang="ts">
  import { getLocale } from "$lib/features/i18n";
  import CalendarHeader from "$lib/features/calendar/_internal/CalendarHeader.svelte";
  import CalendarMonthGrid from "$lib/features/calendar/_internal/CalendarMonthGrid.svelte";
  import CalendarWeekdayRow from "$lib/features/calendar/_internal/CalendarWeekdayRow.svelte";
  import { toMonthGridRange } from "$lib/features/calendar/_internal/toMonthGridRange.ts";
  import type { CalendarView } from "$lib/features/calendar/models/CalendarView.ts";
  import type { CalendarNavigationProps } from "$lib/features/calendar/models/CalendarNavigationProps.ts";
  import { useFilter } from "$lib/features/filters/useFilter.ts";
  import { toRecentlyWatchedType } from "$lib/sections/lists/history/_internal/toRecentlyWatchedType.ts";
  import { useHistoryCalendar } from "$lib/sections/lists/stores/useHistoryCalendar.ts";
  import type { DiscoverMode } from "$lib/features/filters/models/DiscoverMode.ts";

  type HistoryMonthCardProps = WithRequired<
    CalendarNavigationProps,
    "navigation"
  > & {
    mode: DiscoverMode;
    syncId?: number;
    streakDays: ReadonlySet<string>;
    view: CalendarView;
    onToggleView: () => void;
    onSelectDay: (day: { date: Date }) => void;
  };

  const {
    mode,
    syncId,
    streakDays,
    view,
    onToggleView,
    activeDate,
    maxDate,
    navigation,
    onSelectDay,
  }: HistoryMonthCardProps = $props();

  const { filterMap } = useFilter();

  const monthRange = $derived(toMonthGridRange(activeDate, getLocale()));
  const monthStart = $derived(monthRange.start.getTime());

  const { calendar } = $derived(
    useHistoryCalendar({
      start: new Date(monthStart),
      days: monthRange.days,
      type: toRecentlyWatchedType(mode),
      filter: $filterMap,
      syncId,
    }),
  );

  const allDays = $derived($calendar ?? []);
</script>

<div class="trakt-history-month-card">
  <CalendarHeader
    {navigation}
    {activeDate}
    {maxDate}
    {view}
    {onToggleView}
  />
  <CalendarWeekdayRow />
  <CalendarMonthGrid
    {allDays}
    {activeDate}
    {streakDays}
    variant="mini"
    dotVariant="activity"
    isActiveWeekPinned
    {onSelectDay}
  />
</div>

<style lang="scss">
  .trakt-history-month-card {
    display: flex;
    flex-direction: column;
    gap: var(--gap-s);

    padding: var(--ni-12);
    border-radius: var(--border-radius-xl);

    background-color: var(--color-segmented-track-background);
  }
</style>
