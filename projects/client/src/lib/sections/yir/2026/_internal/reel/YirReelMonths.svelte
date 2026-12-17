<script lang="ts">
  import { yirBeats } from "../persona/yirBeats";
  import { languageTag } from "$lib/features/i18n";
  import type { YirPersonaId } from "$lib/requests/models/YirPersonaId";
  import type { YirPersonaResult } from "$lib/requests/models/YirPersonaResult";
  import { toHumanMonth } from "$lib/utils/formatting/date/toHumanMonth";
  import { fly } from "svelte/transition";
  import { personaAccentOn } from "../persona/personaAccentOn";
  import { personaCopy } from "../persona/personaCopy";
  import { monthsWonByPersona } from "./monthsWonByPersona";
  import * as m from "$lib/features/i18n/messages";

  const {
    monthly,
    monthIndex,
    year,
    fallback,
    overall,
    isReducedMotion,
  }: {
    monthly: YirPersonaResult["monthly"];
    monthIndex: number;
    year: number;
    fallback: YirPersonaId;
    overall: string;
    isReducedMotion: boolean;
  } = $props();

  const currentMonth = $derived(monthly.at(monthIndex));
  const isDone = $derived(monthIndex === monthly.length - 1);
  const headPersona = $derived(
    isDone ? fallback : (currentMonth?.persona ?? fallback),
  );

  const language = languageTag();
  const monthList = new Intl.ListFormat(language, {
    style: "short",
    type: "unit",
  });
  const shortMonth = (month: number) =>
    toHumanMonth(new Date(year, month - 1, 1), language, "short");
  const legend = $derived(monthsWonByPersona({ monthly, through: monthIndex }));

  const TEXT_CONTRAST = 4.5;
  const SHAPE_CONTRAST = 3;
</script>

<div class="yir-reel-month-head" class:is-done={isDone}>
  <span class="yir-reel-month-name" class:is-label={isDone}>
    {#if isDone}
      {m.yir_2026_reel_mostly_label()}
    {:else if currentMonth}
      {toHumanMonth(new Date(year, currentMonth.month - 1, 1), language)}
    {/if}
  </span>
  {#if !isDone}
    <span class="yir-reel-month-step">
      {monthIndex + 1} / {monthly.length}
    </span>
  {/if}
</div>
<div class="yir-reel-month-persona" class:is-done={isDone}>
  {#key isDone ? -1 : monthIndex}
    <span
      class="yir-reel-month-persona-name"
      style:color={isDone
        ? undefined
        : personaAccentOn({
            id: headPersona,
            on: fallback,
            minContrast: TEXT_CONTRAST,
          })}
      in:fly={{ y: 24, duration: isReducedMotion ? 0 : yirBeats(3.5) }}
    >
      {isDone ? overall : personaCopy(headPersona).name}
    </span>
  {/key}
</div>
<ol
  class="yir-reel-months"
  style:--fill={monthly.length > 1 ? monthIndex / (monthly.length - 1) : 1}
>
  {#each monthly as entry, index (entry.month)}
    <li
      class:is-on={index <= monthIndex}
      class:is-current={index === monthIndex}
      style:--dot={personaAccentOn({
        id: entry.persona,
        on: fallback,
        minContrast: SHAPE_CONTRAST,
      })}
    >
      <i></i>
      {toHumanMonth(new Date(year, entry.month - 1, 1), language, "short")}
    </li>
  {/each}
</ol>
<ul class="yir-reel-month-legend">
  {#each legend as { persona, months, played } (persona)}
    <li
      class:is-on={played.length > 0}
      style:--dot={personaAccentOn({
        id: persona,
        on: fallback,
        minContrast: SHAPE_CONTRAST,
      })}
    >
      <i></i>
      <span class="yir-reel-month-legend-name">
        {personaCopy(persona).name}
      </span>
      <span class="yir-reel-month-legend-months">
        <span class="legend-months-full" aria-hidden="true">
          {monthList.format(months.map(shortMonth))}
        </span>
        <span class="legend-months-played">
          {monthList.format(played.map(shortMonth))}
        </span>
      </span>
    </li>
  {/each}
</ul>

<style lang="scss">
  .yir-reel-month-head {
    display: flex;
    align-items: baseline;
    gap: var(--ni-16);
    min-height: min(6cqi, var(--ni-48));

    &.is-done {
      align-items: flex-end;
    }
  }

  .yir-reel-month-name {
    font-family: var(--yir-font-display);
    font-size: min(6cqi, var(--ni-48));
    line-height: 1;
    color: var(--color-yir-text-primary);

    &.is-label {
      font-family: var(--yir-font-body);
      font-size: var(--font-size-text);
      color: var(--color-yir-text-muted);
    }
  }

  .yir-reel-month-step {
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    color: var(--color-yir-text-muted);
    font-variant-numeric: tabular-nums;
  }

  .yir-reel-month-persona {
    display: grid;
    min-height: 2.1em;
    font-size: min(9cqi, 12dvh, var(--ni-80));
    align-items: center;

    &.is-done {
      align-items: start;
    }

    .yir-reel-month-persona-name {
      grid-area: 1 / 1;
      font-family: var(--yir-font-display);
      line-height: 1;
      max-width: 18ch;
    }

    &.is-done .yir-reel-month-persona-name {
      font-family: var(--yir-font-body);
      font-size: var(--font-size-title);
      font-weight: 700;
      line-height: 1.3;
      color: var(--color-yir-text-primary);
    }
  }

  .yir-reel-months {
    --dot-size: var(--ni-14);
    --dot-room: var(--ni-8);

    position: relative;
    display: grid;
    grid-template-columns: repeat(var(--months), minmax(0, 1fr));
    width: min(100%, var(--ni-520));
    margin: var(--ni-8) 0 0;
    padding: 0;
    list-style: none;

    &::before,
    &::after {
      content: "";
      position: absolute;
      top: calc(var(--dot-room) + var(--dot-size) / 2 - var(--ni-1));
      inset-inline: calc(50% / var(--months));
      height: var(--ni-2);
      background: var(--color-yir-separator);
    }

    &::after {
      background: var(--color-yir-accent);
      transform-origin: left center;
      transform: scaleX(var(--fill));
      transition: transform var(--transition-increment) ease-out;

      :global([dir="rtl"]) & {
        transform-origin: right center;
      }
    }

    li {
      position: relative;
      z-index: var(--layer-base);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--ni-8);
      font-family: var(--yir-font-mono);
      font-size: var(--font-size-tag);
      color: var(--color-yir-text-muted);
      opacity: 0.35;
      transition: opacity var(--transition-increment);

      &.is-on {
        opacity: 1;
      }

      &.is-current {
        color: var(--color-yir-text-primary);
        font-weight: 600;
      }
    }

    i {
      width: var(--dot-size);
      height: var(--dot-size);
      border-radius: 50%;
      background: var(--dot);
      margin-block: var(--dot-room);
      border: var(--ni-2) solid var(--color-yir-background);
      transition: transform var(--transition-increment) ease-out;
    }

    .is-current i {
      transform: scale(1.6);
      box-shadow: 0 0 0 var(--ni-2) var(--dot);
    }
  }

  .yir-reel-month-legend {
    display: grid;
    grid-template-columns: auto auto auto;
    align-items: center;
    gap: var(--ni-8) var(--ni-12);
    margin: var(--ni-24) 0 0;
    padding: 0;
    list-style: none;
    text-align: start;
    font-size: var(--font-size-tag);

    li {
      display: grid;
      grid-column: 1 / -1;
      grid-template-columns: subgrid;
      align-items: center;
      opacity: 0;
      transition: opacity var(--yir-t-quick) var(--yir-ease);

      &.is-on {
        opacity: 1;
      }
    }

    i {
      width: var(--ni-10);
      height: var(--ni-10);
      border-radius: 50%;
      background: var(--dot);
    }

    .yir-reel-month-legend-name {
      color: var(--color-yir-text-primary);
    }

    .yir-reel-month-legend-months {
      display: grid;
      font-family: var(--yir-font-mono);
      color: var(--color-yir-text-muted);

      .legend-months-full,
      .legend-months-played {
        grid-area: 1 / 1;
      }

      .legend-months-full {
        visibility: hidden;
      }
    }
  }
</style>
