<script lang="ts">
  import SegmentMeter from "$lib/components/meter/SegmentMeter.svelte";
  import type { RealityTier } from "$lib/requests/models/RealityTier.ts";
  import { toRealityTierColor } from "$lib/utils/reality/toRealityTierColor.ts";
  import { toTranslatedRealityTier } from "$lib/utils/formatting/string/toTranslatedRealityTier.ts";
  import {
    REALITY_SEGMENT_COUNT,
    toRealitySegments,
  } from "$lib/utils/reality/toRealitySegments.ts";

  type RealityTierPillProps = {
    tier: RealityTier;
    variant?: "card" | "compact";
    size?: "regular" | "small";
    /** Off beside a ring that already shows the stage. */
    pips?: boolean;
  };

  const {
    tier,
    variant = "card",
    size = "regular",
    pips = true,
  }: RealityTierPillProps = $props();
</script>

<span class="trakt-reality-tier-pill" data-variant={variant} data-tier={tier} data-size={size}
    style:--tier-pill-color={toRealityTierColor(tier)}>
  {#if pips}
    <SegmentMeter
      filled={toRealitySegments(tier)}
      total={REALITY_SEGMENT_COUNT}
      color={toRealityTierColor(tier)}
    />
  {/if}
  <span class="bold ellipsis" class:uppercase={variant === "compact"}>
    {toTranslatedRealityTier(tier)}
  </span>
</span>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-reality-tier-pill {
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
    border-radius: var(--border-radius-xxl);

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

  :global([data-theme="light"]) .trakt-reality-tier-pill[data-size="small"] {
    color: color-mix(in oklab, var(--pill-color) 40%, var(--color-foreground));
  }
</style>
