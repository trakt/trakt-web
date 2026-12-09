<script lang="ts">
  import KpiTile from "$lib/components/kpi/KpiTile.svelte";
  import StatsBentoTile from "$lib/components/kpi/StatsBentoTile.svelte";
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import { languageTag } from "$lib/features/i18n";
  import { toHumanNumber } from "$lib/utils/formatting/number/toHumanNumber";
  import type { MediaStatsLayout } from "./MediaStatsLayout.ts";

  type MediaStatProps = {
    value: number;
    text: string;
    isLoading: boolean;
    layout?: MediaStatsLayout;
  };

  const { value, text, isLoading, layout = "panel" }: MediaStatProps =
    $props();

  /* A zero steps back to grey, so the figures that mean something read. */
  const isQuiet = $derived(!isLoading && value === 0);
</script>

{#snippet figure()}
  {#if isLoading}
    <Skeleton width="var(--ni-32)" height="1lh" />
  {:else}
    {toHumanNumber(value, languageTag())}
  {/if}
{/snippet}

{#if layout === "band"}
  <div class="trakt-media-stat">
    <span class="stat-label">{text}</span>

    <span class="stat-value bold" class:is-quiet={isQuiet}>
      {@render figure()}
    </span>
  </div>
{:else}
  <StatsBentoTile>
    <div class="trakt-media-stat-figure" class:is-quiet={isQuiet}>
      <KpiTile label={text} variant="figure">
        <span>{@render figure()}</span>
      </KpiTile>
    </div>
  </StatsBentoTile>
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index.scss" as *;

  .trakt-media-stat-figure.is-quiet {
    color: var(--color-text-secondary);
  }

  /*
    Band: the number leads, centred, and the hosting row draws the hairlines
    between neighbours.
  */
  .trakt-media-stat {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--ni-2);

    flex: 1;
    padding: 0 var(--ni-8);
    box-sizing: border-box;
  }

  .stat-label {
    @include caption;
    order: 2;
    white-space: nowrap;
    color: var(--color-text-secondary);
  }

  .stat-value {
    font-size: var(--ni-22);
    line-height: var(--ni-28);
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;

    &.is-quiet {
      color: var(--color-text-secondary);
    }
  }
</style>
