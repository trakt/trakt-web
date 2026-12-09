<script lang="ts">
  import DistributionBar from "$lib/components/charts/DistributionBar.svelte";
  import { STRENGTH_RAMP_COLOR } from "$lib/components/charts/strengthRampColor.ts";
  import Tooltip from "$lib/components/tooltip/Tooltip.svelte";
  import { languageTag } from "$lib/features/i18n";
  import * as m from "$lib/features/i18n/messages.ts";
  import { addDays } from "$lib/utils/date/addDays.ts";
  import { toHumanShortDate } from "$lib/utils/formatting/date/toHumanShortDate.ts";
  import { toHumanCount } from "$lib/utils/formatting/number/toHumanCount.ts";
  import { sum } from "$lib/utils/number/sum.ts";
  import type { MonthRhythmProps } from "./MonthRhythmProps.ts";

  const STUB_FRACTION = 0.08;
  const MIN_PLAYED_FRACTION = 0.2;

  const { dailyPlays, daysInMonth, monthStart, label }: MonthRhythmProps =
    $props();

  const peak = $derived(Math.max(1, ...dailyPlays));
  const total = $derived(sum(dailyPlays));

  const days = $derived(
    Array.from({ length: daysInMonth }, (_, index) => {
      const count = dailyPlays.at(index);
      const date = addDays(monthStart, index);

      return {
        index,
        count: count ?? 0,
        isAhead: count == null,
        tooltip: `${toHumanShortDate(date, languageTag())} · ${
          m.text_plays_watched({
            count: toHumanCount(count ?? 0, languageTag()),
          })
        }`,
      };
    }),
  );

  const lastDay = $derived(addDays(monthStart, daysInMonth - 1));
</script>

<!-- The whole month is laid out from the start, so the bars keep their width
     on the 1st and the days still to come wait as faint stubs. -->
<figure class="trakt-month-rhythm" aria-label={label}>
  <div class="month-rhythm-bars" style:--rhythm-days={daysInMonth}>
    {#each days as day (day.index)}
      {#if day.isAhead}
        <span class="rhythm-day is-ahead">
          <DistributionBar
            fraction={STUB_FRACTION}
            orientation="vertical"
            color="var(--viz-neutral)"
            fillStyle="flat"
            track={false}
            animated={false}
          />
        </span>
      {:else}
        <Tooltip
          content={day.tooltip}
          variant="compact"
          sideOffset={4}
          disableHoverableContent
          openOnTap
        >
          <span class="rhythm-day">
            <DistributionBar
              fraction={day.count ? day.count / peak : STUB_FRACTION}
              orientation="vertical"
              minVisible={day.count ? MIN_PLAYED_FRACTION : 0}
              color={day.count ? STRENGTH_RAMP_COLOR : "var(--viz-neutral)"}
              fillStyle={day.count ? "gradient" : "flat"}
              track={false}
              index={day.index / 4}
              --viz-bar-strength={day.count / peak}
            />
          </span>
        </Tooltip>
      {/if}
    {/each}
  </div>

  <figcaption class="month-rhythm-axis tag secondary" aria-hidden="true">
    <span>{toHumanShortDate(monthStart, languageTag())}</span>
    <span>
      {m.text_plays_watched({ count: toHumanCount(total, languageTag()) })}
    </span>
    <span>{toHumanShortDate(lastDay, languageTag())}</span>
  </figcaption>
</figure>

<style lang="scss">
  .trakt-month-rhythm {
    display: flex;
    flex-direction: column;
    gap: var(--ni-8);
    margin: 0;
  }

  .month-rhythm-bars {
    display: grid;
    grid-template-columns: repeat(var(--rhythm-days), minmax(0, 1fr));
    column-gap: var(--ni-3);
    align-items: end;

    block-size: var(--ni-36);

    :global(.trakt-tooltip-trigger) {
      display: block;
      block-size: 100%;
    }
  }

  .rhythm-day {
    --distribution-bar-thickness: 100%;

    display: flex;
    block-size: 100%;

    &.is-ahead {
      opacity: 0.4;
    }
  }

  .month-rhythm-axis {
    display: flex;
    justify-content: space-between;

    span {
      font-size: var(--font-size-tag);
      font-variant-numeric: tabular-nums;
    }
  }
</style>
