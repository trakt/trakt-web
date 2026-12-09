<script lang="ts">
  import DistributionBar from "$lib/components/charts/DistributionBar.svelte";
  import { STRENGTH_RAMP_COLOR } from "$lib/components/charts/strengthRampColor.ts";
  import Tooltip from "$lib/components/tooltip/Tooltip.svelte";
  import { languageTag } from "$lib/features/i18n";
  import { toHumanCount } from "$lib/utils/formatting/number/toHumanCount.ts";
  import { toUserRating } from "$lib/utils/formatting/number/toUserRating.ts";
  import type { RatingSpreadProps } from "./RatingSpreadProps.ts";
  import { toRatingSpread } from "./toRatingSpread.ts";

  const MIN_RATED_FRACTION = 0.12;

  const { distribution, label }: RatingSpreadProps = $props();

  const bars = $derived(toRatingSpread(distribution));
  const peak = $derived(Math.max(1, ...bars.map((bar) => bar.count)));
</script>

<figure class="trakt-rating-spread" aria-label={label}>
  {#each bars as bar (bar.rating)}
    <Tooltip
      content={`${toUserRating(bar.rating, languageTag())} ★ · ${
        toHumanCount(bar.count, languageTag())
      }`}
      variant="compact"
      sideOffset={4}
      disableHoverableContent
      openOnTap
    >
      <span class="rating-spread-bar">
        <DistributionBar
          fraction={bar.count / peak}
          orientation="vertical"
          minVisible={MIN_RATED_FRACTION}
          color={STRENGTH_RAMP_COLOR}
          active={bar.isMode}
          track={false}
          index={bar.rating / 3}
          --viz-bar-strength={bar.count / peak}
        />
      </span>
    </Tooltip>
  {/each}
</figure>

<style lang="scss">
  .trakt-rating-spread {
    display: grid;
    grid-template-columns: repeat(10, minmax(0, 1fr));
    column-gap: var(--ni-2);
    align-items: end;

    inline-size: var(--ni-72);
    block-size: var(--ni-24);
    margin: 0;

    :global(.trakt-tooltip-trigger) {
      display: block;
      block-size: 100%;
    }
  }

  .rating-spread-bar {
    --distribution-bar-thickness: 100%;

    display: flex;
    block-size: 100%;
  }
</style>
