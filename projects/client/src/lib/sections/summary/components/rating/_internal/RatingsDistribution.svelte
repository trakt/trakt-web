<script lang="ts">
  import DistributionBar from "$lib/components/charts/DistributionBar.svelte";
  import KpiTile from "$lib/components/kpi/KpiTile.svelte";
  import StatsBentoTile from "$lib/components/kpi/StatsBentoTile.svelte";
  import StemTag from "$lib/components/tags/StemTag.svelte";
  import Tooltip from "$lib/components/tooltip/Tooltip.svelte";
  import { getLocale } from "$lib/features/i18n";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { MediaRating } from "$lib/requests/models/MediaRating.ts";
  import { toHumanNumber } from "$lib/utils/formatting/number/toHumanNumber";
  import { toTraktRating } from "$lib/utils/formatting/number/toTraktRating";
  import { ratio } from "$lib/utils/number/ratio.ts";
  import { STAR_RATINGS } from "../constants/index.ts";

  type RatingsDistributionProps = {
    trakt: NonNullable<MediaRating["trakt"]>;
  };

  const { trakt }: RatingsDistributionProps = $props();

  type DistributionKey =
    & keyof NonNullable<typeof trakt.distribution>
    & string;

  const buckets = $derived(
    STAR_RATINGS.map((star) => {
      const low = String(star.range.min + 1) as DistributionKey;
      const high = String(star.range.max) as DistributionKey;
      const value = (trakt.distribution?.[low] ?? 0) +
        (trakt.distribution?.[high] ?? 0);
      return { value, star: star.index };
    }),
  );

  const maxValue = $derived(Math.max(...buckets.map((b) => b.value), 1));

  const traktPercent = $derived(toTraktRating(trakt.rating, getLocale()));
  const voteCountText = $derived(toHumanNumber(trakt.votes, getLocale()));
</script>

{#snippet votes()}
  <StemTag>
    <p class="bold tag">{m.text_ratings_votes({ count: voteCountText })}</p>
  </StemTag>
{/snippet}

{#snippet histogram()}
  <div class="trakt-histogram">
    {#each buckets as bucket, i (bucket.star)}
      <Tooltip
        content={toHumanNumber(bucket.value, getLocale())}
        variant="compact"
        sideOffset={4}
        openOnTap
      >
        <div class="histogram-column">
          <div class="histogram-bar">
            <DistributionBar
              orientation="vertical"
              fraction={ratio({ value: bucket.value, total: maxValue })}
              active={bucket.value === maxValue && maxValue > 0}
              minVisible={0.04}
              index={i}
              label="{bucket.star}: {toHumanNumber(bucket.value, getLocale())}"
              --distribution-bar-thickness="100%"
            />
          </div>
          <span class="histogram-label tag secondary">{bucket.star}</span>
        </div>
      </Tooltip>
    {/each}
  </div>
{/snippet}

<!-- The stats drawers' lead tile: the figure, its votes, its spread. -->
<StatsBentoTile span="full" aside={votes} chart={histogram}>
  <KpiTile label={m.header_ratings_trakt()} size="large" variant="figure">
    <span>{traktPercent}</span>
  </KpiTile>
</StatsBentoTile>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-histogram {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    align-items: end;
    gap: var(--ni-8);

    :global(.trakt-tooltip-trigger) {
      transform-origin: bottom;
      transition: transform calc(0.5 * var(--transition-increment)) ease-in-out;

      @include for-mouse {
        &:hover {
          transform: scale(1.05);
        }
      }
    }
  }

  .histogram-column {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--ni-6);
    width: 100%;
  }

  .histogram-bar {
    width: min(100%, var(--ni-40));
    height: var(--ni-48);
    display: flex;
    justify-content: center;
  }

  .histogram-label {
    color: var(--color-text-secondary);
  }
</style>
