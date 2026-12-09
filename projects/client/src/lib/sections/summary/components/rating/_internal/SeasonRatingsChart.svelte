<script lang="ts">
  import LineChart from "$lib/components/charts/LineChart.svelte";
  import StatsBentoTile from "$lib/components/kpi/StatsBentoTile.svelte";
  import { languageTag } from "$lib/features/i18n";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { Season } from "$lib/requests/models/Season.ts";
  import { toPercentage } from "$lib/utils/formatting/number/toPercentage.ts";

  type SeasonPoint = { season: number; rating: number };

  type Props = {
    seasons: Season[];
  };

  const { seasons }: Props = $props();

  const seasonLabel = (season: number) =>
    m.label_season_short({ number: String(season) });

  const points: SeasonPoint[] = $derived.by(() => {
    const now = new Date();
    return seasons
      .filter((s) => s.number > 0 && s.rating != null && s.airDate <= now)
      .map((s) => ({
        season: s.number,
        rating: Math.round((s.rating ?? 0) * 100),
      }))
      .sort((a, b) => a.season - b.season);
  });

  const data = $derived(
    points.map((p) => ({ value: p.rating, label: seasonLabel(p.season) })),
  );
  const tickLabels = $derived(points.map((p) => seasonLabel(p.season)));

  // Zoom the line into its meaningful band rather than anchoring at 0.
  const baseline = $derived(Math.min(...points.map((p) => p.rating), 60));

  const peak = $derived(
    points.length > 0
      ? points.reduce((acc, p) => (p.rating > acc.rating ? p : acc))
      : null,
  );
  const trough = $derived(
    points.length > 0
      ? points.reduce((acc, p) => (p.rating < acc.rating ? p : acc))
      : null,
  );
</script>

{#snippet chart()}
  <div class="chart">
    <LineChart
      {data}
      {tickLabels}
      {baseline}
      showArea
      showDots
      label={m.label_ratings_season_chart()}
      height="var(--ni-160)"
    >
      {#snippet tooltip({ label, value })}
        <span class="season-tooltip">
          {m.text_ratings_season_point({
            season: label,
            rating: toPercentage(value / 100, languageTag()),
          })}
        </span>
      {/snippet}
    </LineChart>
  </div>
{/snippet}

<!-- The stats drawers' chart tile: its caption, the extremes, the line. -->
{#if points.length >= 2}
  <StatsBentoTile span="full" {chart}>
    <div class="trakt-season-ratings-chart">
      <p class="caption secondary">{m.header_ratings_quality_over_time()}</p>
      {#if peak && trough}
        <span class="meta small secondary">
          {m.text_ratings_season_extremes({
            peak: seasonLabel(peak.season),
            peakRating: toPercentage(peak.rating / 100, languageTag()),
            low: seasonLabel(trough.season),
            lowRating: toPercentage(trough.rating / 100, languageTag()),
          })}
        </span>
      {/if}
    </div>
  </StatsBentoTile>
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-season-ratings-chart {
    display: flex;
    flex-direction: column;
    gap: var(--ni-2);
  }

  .meta {
    color: var(--color-text-secondary);
  }

  .chart {
    width: 100%;
  }

  .season-tooltip {
    display: block;
    white-space: nowrap;
    color: var(--color-text-primary);
    font-size: var(--ni-12);
    line-height: 1;
    font-weight: 500;
    padding: var(--ni-6) var(--ni-8);

    @include floating-surface($radius: var(--border-radius-s));
  }
</style>
