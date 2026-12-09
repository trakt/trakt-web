<script lang="ts">
  import { getLocale } from "$lib/features/i18n";
  import type { Snippet } from "svelte";
  import type { CalendarNavigationProps } from "../models/CalendarNavigationProps";
  import type { CalendarView } from "../models/CalendarView.ts";
  import CalendarHeader from "./CalendarHeader.svelte";
  import { toCalendarDayParts } from "./toCalendarDayParts.ts";
  import { toCalendarWeekTitle } from "./toCalendarWeekTitle.ts";

  type CalendarToolbarProps = WithRequired<
    CalendarNavigationProps,
    "navigation"
  > & {
    view?: CalendarView;
    onToggleView?: () => void;
    filters?: Snippet;
    titleDate?: Date;
    hasControls?: boolean;
  };

  const {
    activeDate,
    titleDate = activeDate,
    filters,
    hasControls = true,
    ...headerProps
  }: CalendarToolbarProps = $props();

  const parts = $derived(toCalendarDayParts(titleDate, getLocale()));
  const weekTitle = $derived(
    toCalendarWeekTitle({
      start: activeDate,
      today: new Date(),
      locale: getLocale(),
    }),
  );
</script>

<div class="trakt-calendar-toolbar" data-view={headerProps.view}>
  <div class="toolbar-title">
    <h2 class="toolbar-month">
      {parts.monthLong}
      <span class="toolbar-year">{parts.year}</span>
    </h2>
    <span class="toolbar-week secondary ellipsis">{weekTitle}</span>
  </div>

  {#if filters}
    <div class="toolbar-filters">
      {@render filters()}
    </div>
  {/if}

  {#if hasControls}
    <CalendarHeader {...headerProps} {activeDate} />
  {/if}
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-calendar-toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--gap-s) var(--gap-m);

    min-width: 0;

    :global(.trakt-calendar-header) {
      flex-shrink: 0;
      gap: var(--gap-s);
      margin-inline-start: auto;
    }

    @include for-tablet-sm-and-below {
      flex-wrap: nowrap;

      &[data-view="week"] {
        .toolbar-title {
          transform: translateY(calc(var(--toolbar-week-height) / 2));
        }

        .toolbar-week {
          visibility: hidden;
          opacity: 0;
        }
      }
    }
  }

  .toolbar-title {
    --toolbar-week-height: var(--ni-20);

    display: flex;
    flex-direction: column;
    min-width: 0;

    transition: transform var(--transition-duration-short) ease-in-out;
  }

  .toolbar-filters {
    display: flex;
    align-items: center;

    padding-inline-start: var(--gap-m);
    border-inline-start: var(--border-thickness-xxs) solid
      var(--color-segmented-track-border);
  }

  .toolbar-month {
    margin: 0;

    font-size: var(--ni-28);
    font-weight: 800;
    line-height: 1.1;
    letter-spacing: -0.02em;
    white-space: nowrap;

    @include for-tablet-sm-and-below {
      display: flex;
      flex-direction: column-reverse;

      font-size: var(--ni-20);
    }
  }

  .toolbar-year {
    font-weight: 400;
    color: var(--color-calendar-item-indicator);

    @include for-tablet-sm-and-below {
      font-size: var(--font-size-text);
      letter-spacing: normal;
    }
  }

  .toolbar-week {
    font-size: var(--font-size-text);
    line-height: var(--toolbar-week-height);

    transition:
      opacity var(--transition-duration-short) ease-in-out,
      visibility var(--transition-duration-short) ease-in-out;
  }
</style>
