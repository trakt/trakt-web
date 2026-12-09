<script lang="ts">
  import * as m from "$lib/features/i18n/messages";
  import { formatNumber } from "$lib/utils/format/formatNumber";
  import type { YirVipMetricId } from "../extended/YirVipMetricId";
  import type { YirVsVips } from "../extended/YirVsVips";
  import YirScene from "./YirScene.svelte";

  const {
    id,
    index,
    vsVips,
  }: {
    id: string;
    index: number;
    vsVips: YirVsVips;
  } = $props();

  const metricLabel = (metric: YirVipMetricId) =>
    ({
      hours: m.yir_2026_scene_vs_vips_metric_hours,
      plays: m.yir_2026_scene_vs_vips_metric_plays,
      shows: m.yir_2026_scene_vs_vips_metric_shows,
      movies: m.yir_2026_scene_vs_vips_metric_movies,
      ratings: m.yir_2026_scene_vs_vips_metric_ratings,
      streak: m.yir_2026_scene_vs_vips_metric_streak,
    })[metric]();

  const share = $derived(
    Math.max(1, 100 - Math.floor(vsVips.best.percentile)),
  );
</script>

<YirScene
  {id}
  {index}
  kicker={m.yir_2026_scene_vs_vips_kicker()}
  title={m.yir_2026_scene_vs_vips_title({ share: formatNumber(share) })}
  lead={m.yir_2026_scene_vs_vips_lead({
    metric: metricLabel(vsVips.best.id),
  })}
>
  <div class="yir-vips">
    <span class="yir-vips-sample" data-reveal style:--d="calc(var(--yir-beat) * 1.5)">
      {m.yir_2026_scene_vs_vips_sample()}
    </span>

    <ul class="yir-vips-rows">
      {#each vsVips.placements as placement, position (placement.id)}
        <li
          class="yir-vips-row"
          data-reveal
          style:--d="calc(var(--yir-beat) * ({position} * 0.7 + 2))"
          style:--p={placement.percentile}
        >
          <span class="yir-vips-label">{metricLabel(placement.id)}</span>
          <span class="yir-vips-value">
            {formatNumber(Math.round(placement.value))}
          </span>
          <div class="yir-vips-track" aria-hidden="true">
            <span class="yir-vips-average">
              {m.yir_2026_scene_vs_vips_average({
                value: formatNumber(Math.round(placement.median)),
              })}
            </span>
            <span class="yir-vips-line"></span>
            <span class="yir-vips-tick"></span>
            <span class="yir-vips-knob"></span>
          </div>
          <span class="yir-vips-more">
            {m.yir_2026_scene_vs_vips_more_than({
              percent: formatNumber(Math.floor(placement.percentile)),
            })}
          </span>
        </li>
      {/each}
    </ul>
  </div>
</YirScene>

<style lang="scss">
  .yir-vips {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--ni-16);
    min-width: 0;
    inline-size: 100%;
  }

  .yir-vips-sample {
    padding: var(--ni-4) var(--ni-10);
    border: var(--ni-1) solid var(--color-yir-text-muted);
    border-radius: var(--border-radius-xxl);
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--color-yir-text-secondary);
  }

  .yir-vips-rows {
    display: flex;
    flex-direction: column;
    inline-size: 100%;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .yir-vips-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: end;
    gap: var(--ni-4) var(--ni-16);
    padding-block: var(--ni-12);
    border-bottom: var(--ni-1) solid var(--color-yir-separator);

    @container (min-width: 900px) {
      grid-template-columns: var(--ni-160) var(--ni-120) minmax(0, 1fr) var(--ni-160);
      align-items: center;
      gap: var(--ni-24);
    }
  }

  .yir-vips-label {
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--color-yir-text-muted);
  }

  .yir-vips-value {
    font-family: var(--yir-font-display);
    font-size: clamp(var(--ni-24), 3vw, var(--ni-40));
    line-height: 1;
    font-variant-numeric: tabular-nums;
    color: var(--color-yir-accent);
    text-align: end;

    @container (min-width: 900px) {
      text-align: start;
    }
  }

  .yir-vips-track {
    position: relative;
    grid-column: 1 / -1;
    grid-row: 2;
    height: var(--ni-40);

    @container (min-width: 900px) {
      grid-column: auto;
      grid-row: auto;
    }
  }

  .yir-vips-line {
    position: absolute;
    inset-inline: 0;
    top: var(--ni-28);
    height: var(--ni-2);
    background: var(--color-yir-separator);
  }

  .yir-vips-tick {
    position: absolute;
    inset-inline-start: 50%;
    top: var(--ni-22);
    width: var(--ni-2);
    height: var(--ni-14);
    background: var(--color-yir-text-muted);
    translate: -50% 0;
  }

  .yir-vips-average {
    position: absolute;
    inset-inline-start: 50%;
    top: 0;
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    line-height: var(--ni-16);
    white-space: nowrap;
    color: var(--color-yir-text-muted);
    translate: -50% 0;

    :global([dir="rtl"]) & {
      translate: 50% 0;
    }
  }

  .yir-vips-knob {
    position: absolute;
    inset-inline-start: calc(var(--p) * 1%);
    top: calc(var(--ni-28) + var(--ni-1));
    width: var(--ni-16);
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--color-yir-accent);
    box-shadow: 0 0 0 var(--ni-2) var(--color-yir-background);
    translate: -50% -50%;
    transition:
      inset-inline-start calc(var(--yir-beat) * 10) var(--yir-ease)
        calc(var(--yir-beat) * 6),
      opacity var(--yir-t-reveal) ease calc(var(--yir-beat) * 6);

    :global([dir="rtl"]) & {
      translate: 50% -50%;
    }
  }

  :global(.trakt-yir-scene:not(.is-in)) .yir-vips-knob {
    inset-inline-start: 0;
    opacity: 0;
  }

  .yir-vips-more {
    grid-column: 1 / -1;
    grid-row: 3;
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--color-yir-text-secondary);

    @container (min-width: 900px) {
      grid-column: auto;
      grid-row: auto;
      text-align: end;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .yir-vips-knob,
    :global(.trakt-yir-scene:not(.is-in)) .yir-vips-knob {
      inset-inline-start: calc(var(--p) * 1%);
      opacity: 1;
      transition: none;
    }
  }
</style>
