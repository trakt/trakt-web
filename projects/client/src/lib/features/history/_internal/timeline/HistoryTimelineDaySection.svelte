<script lang="ts">
  import { getLocale } from "$lib/features/i18n";
  import * as m from "$lib/features/i18n/messages.ts";
  import { dateKey } from "$lib/features/calendar/_internal/dateKey.ts";
  import type { HistoryEntry } from "$lib/sections/lists/stores/models/HistoryEntry.ts";
  import { tick, type Snippet } from "svelte";
  import type { HistoryLivePlay } from "../models/HistoryLivePlay.ts";
  import { toPlaysSummaryLabel } from "../toPlaysSummaryLabel.ts";
  import { groupHistoryDayPlays } from "../grouping/groupHistoryDayPlays.ts";
  import HistoryStackCard from "./HistoryStackCard.svelte";
  import HistoryTimelineCard from "./HistoryTimelineCard.svelte";
  import type { HistoryLayout } from "../models/HistoryLayout.ts";
  import HistoryListRow from "../list/HistoryListRow.svelte";
  import HistoryListStackRow from "../list/HistoryListStackRow.svelte";
  import type { HistoryRowActions } from "../list/HistoryRowActions.ts";
  import { toOpenStackColumns } from "./toOpenStackColumns.ts";
  import type { OpenStacks } from "./openStacks.svelte.ts";
  import type { HistoryTimelineDay } from "./models/HistoryTimelineDay.ts";
  import { toHistoryDayLabel } from "./toHistoryDayLabel.ts";

  const {
    day,
    item,
    live,
    cardStyle,
    isGrouped,
    stacks,
    isList,
    layout,
    columns,
    rowActions,
  }: {
    day: HistoryTimelineDay;
    item: Snippet<[HistoryEntry]>;
    live: HistoryLivePlay | Nil;
    cardStyle: "summary" | "cover";
    isGrouped: boolean;
    stacks: OpenStacks;
    isList: boolean;
    layout: HistoryLayout;
    columns: number;
    rowActions: HistoryRowActions;
  } = $props();

  const kicker = $derived.by(() => {
    if (day.isToday) return m.text_calendar_today();
    if (day.isYesterday) return m.text_history_day_yesterday();

    return null;
  });

  const dayItems = $derived(
    groupHistoryDayPlays({ entries: day.items, isGrouped }),
  );

  const stackColumns = $derived(
    toOpenStackColumns({
      cells: dayItems.map(({ key, type }) => ({ key, type })),
      openKeys: new Set(
        dayItems.filter(({ key }) => stacks.isOpen(key)).map(({ key }) => key),
      ),
      columns,
      leadingCells: day.hasLive && live ? 1 : 0,
    }),
  );

  const FOCUS_RETRY_FRAMES = 20;

  type FocusToggleParams = {
    key: string;
    frames: number;
    isPointer: boolean;
  };

  function focusToggle({ key, frames, isPointer }: FocusToggleParams) {
    const toggle = document.querySelector<HTMLElement>(
      `[data-stack-toggle="${CSS.escape(key)}"]`,
    );
    if (toggle) {
      return toggle.focus({ focusVisible: !isPointer } as FocusOptions);
    }
    if (frames === 0) return;

    requestAnimationFrame(() =>
      focusToggle({ key, frames: frames - 1, isPointer }),
    );
  }

  async function toggleStack({
    key,
    event,
  }: {
    key: string;
    event: MouseEvent;
  }) {
    const isPointer = event.detail > 0;
    stacks.toggle(key);
    await tick();
    focusToggle({
      key,
      frames: FOCUS_RETRY_FRAMES,
      isPointer,
    });
  }

  const summaryLabel = $derived(
    day.summary.plays > 0 ? toPlaysSummaryLabel(day.summary) : null,
  );
</script>

<section id={dateKey(day.date)} class="calendar-day-anchor history-day">
  <header class="history-day-header">
    {#if kicker}
      <span class="history-day-kicker">{kicker}</span>
    {/if}
    <h3 class="history-day-date">{toHistoryDayLabel(day.date, getLocale())}</h3>
    {#if summaryLabel}
      <span class="history-day-summary secondary">· {summaryLabel}</span>
    {/if}
  </header>

  <div class="history-day-grid" class:is-list={isList}>
    {#if day.hasLive && live}
      <div class="history-day-live">
        <HistoryTimelineCard entry={live.entry} style={cardStyle} {live} />
      </div>
    {/if}
    {#each dayItems as dayItem (dayItem.key)}
      {#if dayItem.type === "play"}
        {@render item(dayItem.entry)}
      {:else if isList}
        {@const isOpen = stacks.isOpen(dayItem.key)}
        <HistoryListStackRow
          entries={dayItem.entries}
          stackKey={dayItem.key}
          {isOpen}
          {layout}
          menu={rowActions.menu}
          onToggle={(event) => toggleStack({ key: dayItem.key, event })}
        />
        {#if isOpen}
          <div class="history-list-group" data-layout={layout}>
            {#each dayItem.entries as entry (entry.key)}
              <HistoryListRow
                {entry}
                {layout}
                note={rowActions.noteFor(entry)}
                isInGroup
                onShare={rowActions.onShare}
                onEditNote={rowActions.onEditNote}
                menu={rowActions.menu}
              />
            {/each}
          </div>
        {/if}
      {:else if stacks.isOpen(dayItem.key)}
        <div
          class="history-card-group"
          style:grid-column="{stackColumns.get(dayItem.key) ?? 1} / -1"
        >
          <HistoryStackCard
            entries={dayItem.entries}
            stackKey={dayItem.key}
            isOpen
            onToggle={(event) => toggleStack({ key: dayItem.key, event })}
          />
          {#each dayItem.entries as entry (entry.key)}
            <HistoryTimelineCard {entry} style={cardStyle} />
          {/each}
        </div>
      {:else}
        <HistoryStackCard
          entries={dayItem.entries}
          stackKey={dayItem.key}
          onToggle={(event) => toggleStack({ key: dayItem.key, event })}
        />
      {/if}
    {/each}
  </div>
</section>

<style lang="scss">
  .history-day {
    scroll-margin-top: var(--calendar-sticky-top, 0px);

    display: flex;
    flex-direction: column;
    gap: var(--ni-4);
  }

  .history-day-header {
    position: sticky;
    top: var(--calendar-sticky-top, 0px);
    z-index: var(--layer-raised);

    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    column-gap: var(--gap-s);

    padding-block: var(--gap-xs);
    background-color: var(--color-background);
  }

  .history-day-kicker {
    font-size: var(--font-size-text-small);
    font-weight: 800;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--color-text-secondary);
  }

  .history-day-date {
    font-size: var(--ni-16);
    font-weight: 700;
  }

  .history-day-summary {
    font-size: var(--font-size-text-small);
    white-space: nowrap;
  }

  .history-day-grid {
    display: grid;
    grid-template-columns: repeat(
      var(--history-columns, 2),
      minmax(0, 1fr)
    );
    gap: var(--ni-24) var(--ni-18);

    &.is-list {
      display: flex;
      flex-direction: column;
      gap: 0;
    }
  }

  .history-day-live {
    max-width: var(--ni-340);
    margin-block-end: var(--ni-12);
  }

  .history-card-group {
    display: grid;
    grid-template-columns: subgrid;
    row-gap: var(--ni-24);

    margin: calc(-1 * var(--ni-12));
    padding: var(--ni-12);

    border-radius: var(--border-radius-l);
    background-color: var(--color-history-group-bar-background);
  }

  .history-list-group {
    --history-group-indent: var(--ni-22);

    position: relative;
    padding-inline-start: var(--history-group-indent);

    &::before {
      content: "";

      position: absolute;
      inset-block: 0;
      inset-inline-start: var(--ni-4);
      width: var(--ni-2);

      background-color: var(--color-history-chip-badge-background);
    }
  }

  .history-list-group[data-layout="phone"] {
    --history-group-indent: var(--ni-12);
  }
</style>
