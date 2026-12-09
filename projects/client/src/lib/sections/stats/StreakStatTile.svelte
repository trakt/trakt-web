<script lang="ts">
  import LoadingIndicator from "$lib/components/icons/LoadingIndicator.svelte";
  import { languageTag } from "$lib/features/i18n/index.ts";
  import { toHumanNumber } from "$lib/utils/formatting/number/toHumanNumber.ts";
  import type { Snippet } from "svelte";

  type StreakStatTileProps = {
    value: number;
    label: string;
    sub: string;
    format?: (value: number, locale: string) => string;
    isLoading?: boolean;
    variant?: "emphasis" | "plain";
    lead?: Snippet;
  };

  const {
    value,
    label,
    sub,
    format = toHumanNumber,
    isLoading = false,
    variant = "emphasis",
    lead,
  }: StreakStatTileProps = $props();
</script>

<div class="trakt-streak-stat-tile" data-variant={variant}>
  {#if isLoading}
    <LoadingIndicator size="small" />
  {:else}
    <p class="streak-stat-value bold">
      {#if lead}{@render lead()}{/if}
      {format(value, languageTag())}
    </p>
  {/if}
  <p class="streak-stat-label bold">{label}</p>
  <p class="streak-stat-sub secondary">{sub}</p>
</div>

<style lang="scss">
  .trakt-streak-stat-tile {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--gap-micro);

    padding: var(--ni-12);

    border-radius: var(--border-radius-l);
    background: var(--color-card-background);
    box-shadow: var(--shadow-base);
  }

  .streak-stat-value {
    display: flex;
    align-items: center;
    gap: var(--gap-micro);

    font-size: var(--ni-22);
    color: var(--color-text-emphasis);
  }

  .trakt-streak-stat-tile[data-variant="plain"] {
    padding: var(--ni-12) var(--ni-14);

    border-radius: var(--border-radius-m);
    background: color-mix(in srgb, var(--color-foreground) 4%, transparent);
    box-shadow: none;

    .streak-stat-value {
      font-weight: 800;
      color: var(--color-text-primary);
    }

    .streak-stat-label {
      font-size: var(--font-size-text-small);
    }

    .streak-stat-sub {
      font-size: var(--ni-11);
      color: var(--shade-400);
    }
  }
</style>
