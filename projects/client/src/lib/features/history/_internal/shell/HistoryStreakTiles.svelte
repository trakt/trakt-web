<script lang="ts">
  import { getIntlLocale, languageTag } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import StreakGlyphIcon from "$lib/sections/stats/_internal/icons/StreakGlyphIcon.svelte";
  import type { MonthlyStats } from "$lib/sections/stats/_internal/utils/computeMonthlyStats.ts";
  import { toStreakEndsIn } from "$lib/sections/stats/_internal/toStreakEndsIn.ts";
  import StreakStatTile from "$lib/sections/stats/StreakStatTile.svelte";
  import { toGroupedNumber } from "$lib/utils/formatting/number/toGroupedNumber.ts";
  import { toPercentage } from "$lib/utils/formatting/number/toPercentage.ts";

  const { stats, now }: { stats: MonthlyStats | Nil; now: Date } = $props();

  const daysInMonth = $derived(
    new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate(),
  );

  const endsIn = $derived.by(() => {
    const { unit, value } = toStreakEndsIn(now);

    return new Intl.NumberFormat(getIntlLocale(languageTag()), {
      style: "unit",
      unit,
      unitDisplay: "narrow",
    }).format(value);
  });

  const daysActiveRatio = $derived(
    stats && stats.totalElapsedDaysThisMonth > 0
      ? stats.activeDaysThisMonth / stats.totalElapsedDaysThisMonth
      : 0,
  );
</script>

{#snippet flame()}
  <span class="history-tile-flame" aria-hidden="true">
    <StreakGlyphIcon />
  </span>
{/snippet}

<div class="trakt-history-streak-tiles">
  <section class="history-tiles-section">
    <h3 class="history-tiles-label bold">{m.header_history_streak()}</h3>
    <div class="history-tiles-grid">
      <StreakStatTile
        variant="plain"
        isLoading={!stats}
        value={stats?.currentStreak ?? 0}
        label={m.label_stats_current_streak()}
        sub={m.text_history_streak_ends_in({ duration: endsIn })}
        format={toGroupedNumber}
        lead={flame}
      />
      <StreakStatTile
        variant="plain"
        isLoading={!stats}
        value={stats?.previousStreak ?? 0}
        label={m.label_stats_previous_streak()}
        sub={m.text_stats_ended()}
        format={toGroupedNumber}
      />
    </div>
  </section>

  <section class="history-tiles-section">
    <h3 class="history-tiles-label bold">{m.text_this_month()}</h3>
    <div class="history-tiles-grid">
      <StreakStatTile
        variant="plain"
        isLoading={!stats}
        value={stats?.activeDaysThisMonth ?? 0}
        label={m.label_stats_active_days()}
        sub={m.text_stats_out_of({ count: String(daysInMonth) })}
      />
      <StreakStatTile
        variant="plain"
        isLoading={!stats}
        value={daysActiveRatio}
        label={m.label_stats_days_active()}
        sub={m.text_this_month()}
        format={toPercentage}
      />
      <StreakStatTile
        variant="plain"
        isLoading={!stats}
        value={stats?.droppedStreaksThisMonth ?? 0}
        label={m.label_stats_dropped_streaks()}
        sub={m.text_this_month()}
      />
      <StreakStatTile
        variant="plain"
        isLoading={!stats}
        value={stats?.activeDaysThisYear ?? 0}
        label={m.label_stats_active_days()}
        sub={m.text_this_year()}
      />
    </div>
  </section>
</div>

<style lang="scss">
  .trakt-history-streak-tiles {
    display: flex;
    flex-direction: column;
    gap: var(--gap-m);
  }

  .history-tiles-section {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xs);
  }

  .history-tiles-label {
    margin: 0;
    padding-inline: var(--ni-4);

    font-size: var(--font-size-text-small);
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--color-text-secondary);
  }

  .history-tiles-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--gap-xs);
  }

  .history-tile-flame {
    --streak-glyph-fill: color-mix(
      in srgb,
      var(--color-calendar-streak-indicator) 45%,
      transparent
    );

    display: flex;
    color: var(--color-calendar-streak-indicator);

    :global(svg) {
      width: var(--ni-22);
      height: var(--ni-22);
    }
  }
</style>
