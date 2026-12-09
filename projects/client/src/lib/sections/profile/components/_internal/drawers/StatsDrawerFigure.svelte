<script lang="ts">
  import LockIcon from "$lib/components/icons/LockIcon.svelte";
  import KpiTile from "$lib/components/kpi/KpiTile.svelte";
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import { languageTag } from "$lib/features/i18n";
  import { toHumanCount } from "$lib/utils/formatting/number/toHumanCount.ts";
  import StatIcon from "../StatIcon.svelte";
  import type { StatsDrawerFigureProps } from "./StatsDrawerFigureProps.ts";

  const {
    label,
    value,
    isLoading,
    size = "normal",
    icon,
    glyph,
    note,
  }: StatsDrawerFigureProps = $props();
</script>

{#snippet statIcon()}
  {#if glyph}
    {@render glyph()}
  {:else if icon}
    <span class="figure-icon"><StatIcon key={icon} /></span>
  {/if}
{/snippet}

{#snippet figureNote()}
  {#if note && !isLoading}
    <span class="figure-note small secondary">{note}</span>
  {/if}
{/snippet}

<!-- A zero or a locked stat steps back to grey, so the figures that mean
     something are the ones that read. -->
<div class="trakt-stats-drawer-figure" class:is-quiet={!isLoading && !value}>
  <KpiTile
    {label}
    {size}
    variant="figure"
    icon={glyph || icon ? statIcon : undefined}
    delta={note ? figureNote : undefined}
  >
    {#if isLoading}
      <Skeleton width="var(--ni-48)" height="1lh" />
    {:else if value == null}
      <span class="figure-lock"><LockIcon /></span>
    {:else}
      <span>{toHumanCount(value, languageTag())}</span>
    {/if}
  </KpiTile>
</div>

<style lang="scss">
  .trakt-stats-drawer-figure {
    min-inline-size: 0;

    &.is-quiet {
      color: var(--color-text-secondary);
    }
  }

  .figure-icon {
    display: flex;
    color: var(--viz-5);

    .is-quiet & {
      color: inherit;
    }
  }

  .figure-note {
    font-size: var(--font-size-tag);
  }

  .figure-lock {
    display: inline-flex;

    :global(svg) {
      width: var(--ni-18);
      height: var(--ni-18);
    }
  }
</style>
