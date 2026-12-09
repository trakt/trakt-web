<script lang="ts">
  import SegmentMeter from "$lib/components/meter/SegmentMeter.svelte";
  import type { MatchKind } from "$lib/requests/models/MatchKind.ts";
  import { matchLevel } from "./matchLevel.ts";
  import { matchSteps } from "./matchSteps.ts";
  import { matchTiers } from "./matchTiers.ts";

  type MatchTierPillProps = {
    score: number | null;
    kind: MatchKind;
    variant?: "card" | "compact";
    size?: "regular" | "small";
    /** Off beside a ring that already shows the level. */
    pips?: boolean;
  };

  const {
    score,
    kind,
    variant = "card",
    size = "regular",
    pips = true,
  }: MatchTierPillProps = $props();

  const level = $derived(matchLevel(score, kind));
  const tier = $derived(level === 0 ? null : matchTiers(kind)[level]);
  const steps = $derived(matchSteps(kind));
  const color = $derived(
    kind === "match" && level === 3 ? "var(--color-match-maybe)" : tier?.color,
  );
</script>

{#if tier}
  <span class="trakt-match-tier-pill" data-variant={variant} data-size={size}
    style:--tier-pill-color={color}>
    {#if pips}
      <SegmentMeter filled={steps.findIndex((step) => step === level) + 1} total={steps.length} {color} />
    {/if}
    <span class="bold ellipsis" class:uppercase={variant === "compact"}>
      {tier.label()}
    </span>
  </span>
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-match-tier-pill {
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
    gap: var(--gap-xs);

    box-sizing: border-box;
    height: var(--ni-24);
    max-width: 100%;
    white-space: nowrap;

    color: var(--color-text-emphasis);
    background: color-mix(in srgb, var(--color-text-emphasis) 14%, transparent);
    border-radius: var(--border-radius-xl);

    span {
      color: inherit;
    }

    &[data-variant="card"] {
      padding: 0 var(--ni-10);

      span.bold {
        font-size: var(--font-size-text-small);
      }
    }

    &[data-variant="compact"] {
      padding: 0 var(--ni-10);

      span.bold {
        font-size: var(--font-size-tag);
      }
    }

    &[data-size="small"] {
      @include caption;
      --pill-color: var(--tier-pill-color, var(--color-text-emphasis));

      height: var(--ni-22);
      color: var(--pill-color);
      background: color-mix(in srgb, var(--pill-color) 16%, transparent);
      border-radius: var(--border-radius-pill);

      /* Word first, pips after - the same reading order as the verdict pill
         it sits beside. */
      span.bold {
        order: -1;
        font-size: inherit;
        line-height: inherit;
        letter-spacing: inherit;
      }
    }
  }

  :global([data-theme="light"]) .trakt-match-tier-pill[data-size="small"] {
    color: color-mix(in oklab, var(--pill-color) 40%, var(--color-foreground));
  }
</style>
