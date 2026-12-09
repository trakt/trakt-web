<script lang="ts">
  import { getLocale } from "$lib/features/i18n";
  import CalendarMonthGrid from "$lib/features/calendar/_internal/CalendarMonthGrid.svelte";
  import CalendarWeekdayRow from "$lib/features/calendar/_internal/CalendarWeekdayRow.svelte";
  import { toMonthGridRange } from "$lib/features/calendar/_internal/toMonthGridRange.ts";
  import type { DiscoverMode } from "$lib/features/filters/models/DiscoverMode.ts";
  import { useFilter } from "$lib/features/filters/useFilter.ts";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import { toRecentlyWatchedType } from "$lib/sections/lists/history/_internal/toRecentlyWatchedType.ts";
  import type { HistoryEntry } from "$lib/sections/lists/stores/models/HistoryEntry.ts";
  import { useHistoryCalendar } from "$lib/sections/lists/stores/useHistoryCalendar.ts";

  const {
    mode,
    syncId,
    activeDate,
    onSelectDay,
  }: {
    mode: DiscoverMode;
    syncId?: number;
    activeDate: Date;
    onSelectDay: (day: { date: Date }) => void;
  } = $props();

  const { filterMap } = useFilter();

  const monthRange = $derived(toMonthGridRange(activeDate, getLocale()));
  const monthStart = $derived(monthRange.start.getTime());

  const { calendar, isLoading } = $derived(
    useHistoryCalendar({
      start: new Date(monthStart),
      days: monthRange.days,
      type: toRecentlyWatchedType(mode),
      filter: $filterMap,
      syncId,
    }),
  );

  const toPosterUrl = (entry: HistoryEntry) =>
    entry.type === "movie"
      ? entry.movie.poster.url.thumb
      : entry.show.poster.url.thumb;
</script>

{#snippet preview(entries: HistoryEntry[])}
  {#each entries as entry (entry.key)}
    <CrossOriginImage
      classList="history-month-poster"
      animate={false}
      src={toPosterUrl(entry)}
      alt=""
    />
  {/each}
{/snippet}

<div class="trakt-history-month-view">
  <CalendarWeekdayRow />
  <CalendarMonthGrid
    allDays={$calendar ?? []}
    {activeDate}
    {preview}
    variant="fill"
    isLoading={$isLoading}
    {onSelectDay}
  />
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-history-month-view {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xs);

    min-height: calc(100dvh - var(--navbar-height) - var(--gap-xl));

    padding: var(--ni-10) var(--ni-8);
    border-radius: var(--border-radius-xl);

    background-color: var(--color-calendar-background);

    @include for-mobile {
      min-height: calc(
        100dvh - var(--navbar-height) - var(--mobile-navbar-height) - var(
            --gap-xl
          )
      );
    }

    :global(.history-month-poster) {
      place-self: center;

      width: auto;
      height: auto;
      max-width: 100%;
      max-height: 100%;
      min-height: 0;
      aspect-ratio: 2 / 3;

      object-fit: cover;
      border-radius: var(--border-radius-xs);
    }
  }
</style>
