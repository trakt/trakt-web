<script lang="ts">
  import Tooltip from "$lib/components/tooltip/Tooltip.svelte";
  import type { KpiTileProps } from "./KpiTileProps.ts";

  // SOT KPI tile: the "caption + headline value + optional delta" pattern that
  // stat cards across stats/profile/yir/rating each re-implemented. Purely
  // presentational and card-agnostic - wrap in <Card> at the call site when a
  // surface is needed.
  const {
    label,
    children,
    delta,
    icon,
    tooltip,
    size = "normal",
    align = "start",
    variant = "tile",
  }: KpiTileProps = $props();
</script>

<div
  class="trakt-kpi-tile"
  data-size={size}
  data-align={align}
  data-variant={variant}
>
  {#if icon}
    <div class="kpi-icon">{@render icon()}</div>
  {/if}

  <p class="kpi-label small secondary ellipsis">{label}</p>

  <div class="kpi-value">
    {#if tooltip}
      <Tooltip content={tooltip} side="right" openOnTap>
        {@render children()}
      </Tooltip>
    {:else}
      {@render children()}
    {/if}
  </div>

  {#if delta}
    <div class="kpi-delta">{@render delta()}</div>
  {/if}
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-kpi-tile {
    --kpi-value-size: var(--ni-24);

    display: flex;
    flex-direction: column;
    gap: var(--gap-xs);
    justify-content: space-between;
    min-width: 0;
    height: 100%;
    box-sizing: border-box;

    &[data-size="large"] {
      --kpi-value-size: var(--ni-32);
    }

    &[data-align="center"] {
      align-items: center;
      text-align: center;
    }

    &[data-align="start"] {
      align-items: flex-start;
    }
  }

  .kpi-label {
    margin: 0;
    color: var(--kpi-label-color, var(--color-text-secondary));
  }

  /* A wordmark (a source's logo) keeps its proportions through the hooks. */
  .kpi-icon :global(svg) {
    width: var(--kpi-icon-width, var(--ni-18));
    height: var(--kpi-icon-height, var(--ni-18));
  }

  .kpi-value {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--gap-xxs);
    min-width: 0;

    &,
    :global(span),
    :global(p) {
      font-size: var(--kpi-value-size);
      line-height: 1.05;
      font-weight: 700;
    }

    // Split value parts (e.g. "2h" "11m") inherit the headline size.
    :global(.trakt-tooltip-trigger) {
      display: flex;
      flex-wrap: wrap;
      gap: var(--gap-xxs);
      align-items: center;
    }
  }

  .kpi-delta {
    display: flex;
    align-items: center;
  }

  .trakt-kpi-tile[data-variant="figure"] {
    --kpi-value-size: var(--ni-30);
    --kpi-value-line: var(--ni-36);

    justify-content: flex-start;
    gap: var(--ni-2);

    &[data-size="large"] {
      --kpi-value-size: var(--ni-48);
      --kpi-value-line: var(--ni-52);
    }

    .kpi-icon {
      margin-block-end: var(--ni-6);
    }

    .kpi-label {
      @include caption;
      order: 2;
      max-inline-size: 100%;

    }

    /* A row of fixed-height tiles sets `auto` to sit the delta on the
       tile's floor, level with the charts beside it. */
    .kpi-delta {
      order: 3;
      margin-block-start: var(--kpi-delta-offset, var(--ni-4));
    }

    .kpi-value {
      min-block-size: var(--kpi-value-line);

      font-variant-numeric: tabular-nums;
      letter-spacing: -0.03em;

      /* Split durations ("10h" "25m") keep a word space at headline sizes. */
      &,
      :global(.trakt-tooltip-trigger) {
        column-gap: 0.22em;
      }

      &,
      :global(span),
      :global(p) {
        font-weight: 800;
        line-height: var(--kpi-value-line);
      }
    }
  }
</style>
