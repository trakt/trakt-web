<script lang="ts">
  import SegmentedBar from "$lib/components/charts/SegmentedBar.svelte";
  import LockIcon from "$lib/components/icons/LockIcon.svelte";
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import SparkleIcon from "$lib/components/icons/SparkleIcon.svelte";
  import TrendLineUpIcon from "$lib/components/icons/TrendLineUpIcon.svelte";
  import StemTag from "$lib/components/tags/StemTag.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import { languageTag } from "$lib/features/i18n";
  import * as m from "$lib/features/i18n/messages.ts";
  import { toHumanCount } from "$lib/utils/formatting/number/toHumanCount.ts";
  import { toUserRating } from "$lib/utils/formatting/number/toUserRating.ts";
  import { ratio } from "$lib/utils/number/ratio.ts";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import { useAllTimeStatsDetails } from "../../../stores/useAllTimeStatsDetails.ts";
  import AllTimeReviewLink from "../AllTimeReviewLink.svelte";
  import RatingSpread from "./RatingSpread.svelte";
  import StatsBentoTile from "$lib/components/kpi/StatsBentoTile.svelte";
  import StatsDrawerContent from "./StatsDrawerContent.svelte";
  import StatsDrawerFigure from "./StatsDrawerFigure.svelte";
  import { toRatingSpread } from "./toRatingSpread.ts";
  import { onMount } from "svelte";

  const ANALYTICS_SOURCE = "all-time-stats";
  const MINUTES_IN_DAY = 24 * 60;
  // Steps of the screen time purple ramp, deep to light, so the splits read
  // as the same family as every other bar in the app.
  const RAMP_DEEP = "var(--viz-5)";
  const RAMP_MID = "color-mix(in oklab, var(--viz-3), var(--viz-5))";
  const RAMP_LIGHT = "var(--viz-3)";

  const { slug = "me" }: { slug?: string } = $props();

  const { details, isLoading } = useAllTimeStatsDetails(fromRune(() => slug));

  const now = new Date();
  const currentYear =
    now.getUTCMonth() === 0 ? now.getUTCFullYear() - 1 : now.getUTCFullYear();
  const previousYear = currentYear - 1;

  const yearToDateHref = $derived(
    UrlBuilder.users(slug).yearToDate(currentYear),
  );
  const yearInReviewHref = $derived(
    UrlBuilder.users(slug).yearToDate(previousYear),
  );

  const { track } = useTrack(AnalyticsEvent.Link);
  const { track: trackDrilldown } = useTrack(AnalyticsEvent.Drilldown);

  onMount(() => trackDrilldown({ source: "stats", type: "all-time" }));

  const hours = $derived(
    $details.minuteCount == null ? null : Math.round($details.minuteCount / 60),
  );
  const days = $derived(
    Math.round(($details.minuteCount ?? 0) / MINUTES_IN_DAY),
  );

  const hoursSplit = $derived([
    {
      label: m.label_stats_episodes(),
      value: $details.episodeMinuteCount ?? 0,
      color: RAMP_DEEP,
    },
    {
      label: m.label_stats_movies(),
      value: $details.movieMinuteCount ?? 0,
      color: RAMP_LIGHT,
    },
  ]);
  const hasHoursSplit = $derived(hoursSplit.some(({ value }) => value > 0));

  const progress = $derived.by(() => {
    const { startedCount, finishedCount, droppedCount } = $details;
    if (startedCount == null || finishedCount == null || droppedCount == null) {
      return null;
    }

    const total = startedCount + finishedCount + droppedCount;
    if (total === 0) return null;

    const toItem = (label: string, value: number, color: string) => ({
      label,
      value,
      color,
      sublabel: toHumanCount(value, languageTag()),
    });

    return {
      finishedShare: Math.round(ratio({ value: finishedCount, total }) * 100),
      items: [
        toItem(m.label_stats_finished(), finishedCount, RAMP_DEEP),
        toItem(m.tag_text_started(), startedCount, RAMP_MID),
        toItem(m.tag_text_dropped(), droppedCount, RAMP_LIGHT),
      ],
    };
  });

  const ratingSpread = $derived(
    $details.ratingDistribution
      ? toRatingSpread($details.ratingDistribution)
      : [],
  );
  const mostGivenRating = $derived(
    ratingSpread.find((bar) => bar.isMode)?.rating,
  );

  const ledger = $derived([
    {
      key: "lists",
      label: m.stat_text_lists(),
      value: $details.listCount,
    },
    {
      key: "comments",
      label: m.label_stats_comments(),
      value: $details.commentCount,
    },
  ]);

  const hasLockedStats = $derived(
    $details.listCount == null || $details.startedCount == null,
  );
</script>

{#snippet ratingGlyph()}
  {#if $details.ratingDistribution}
    <RatingSpread
      distribution={$details.ratingDistribution}
      label={m.label_stats_rating_spread_chart()}
    />
  {/if}
{/snippet}

<StatsDrawerContent
  {hasLockedStats}
  isLoading={$isLoading}
  upsellSource={ANALYTICS_SOURCE}
>
  <StatsBentoTile span="full">
    <StatsDrawerFigure
      label={m.yir_label_hours_watched()}
      value={hours}
      isLoading={$isLoading}
      size="large"
    />

    {#snippet aside()}
      {#if !$isLoading && days > 0}
        <StemTag>
          <p class="bold tag">
            {m.text_stats_days_of_watching({
              count: toHumanCount(days, languageTag()),
            })}
          </p>
        </StemTag>
      {/if}
    {/snippet}

    {#snippet chart()}
      {#if !$isLoading && hasHoursSplit}
        <SegmentedBar
          items={hoursSplit}
          label={m.label_stats_hours_split_chart()}
          variant="compact"
        />
      {/if}
    {/snippet}
  </StatsBentoTile>

  <StatsBentoTile>
    <StatsDrawerFigure
      label={m.label_stats_plays()}
      value={$details.playCount}
      isLoading={$isLoading}
      icon="plays"
    />
  </StatsBentoTile>

  <StatsBentoTile>
    <StatsDrawerFigure
      label={m.label_stats_ratings()}
      value={$details.ratingCount}
      isLoading={$isLoading}
      note={mostGivenRating
        ? m.text_stats_mostly_rating({
          rating: `${toUserRating(mostGivenRating, languageTag())} ★`,
        })
        : undefined}
      icon="ratings"
      glyph={$details.ratingDistribution && mostGivenRating
        ? ratingGlyph
        : undefined}
    />
  </StatsBentoTile>

  <StatsBentoTile span="full">
    <StatsDrawerFigure
      label={m.label_stats_shows()}
      value={$details.showCount}
      isLoading={$isLoading}
    />

    {#snippet aside()}
      {#if !$isLoading && progress}
        <StemTag>
          <p class="bold tag">
            {m.text_stats_finished_share({
              percent: `${progress.finishedShare}`,
            })}
          </p>
        </StemTag>
      {/if}
    {/snippet}

    {#snippet chart()}
      {#if !$isLoading && progress}
        <SegmentedBar
          items={progress.items}
          label={m.label_stats_show_progress_chart()}
          variant="compact"
        />
      {/if}
    {/snippet}
  </StatsBentoTile>

  <StatsBentoTile>
    <StatsDrawerFigure
      label={m.label_stats_movies()}
      value={$details.movieCount}
      isLoading={$isLoading}
      icon="movies"
    />
  </StatsBentoTile>

  <StatsBentoTile>
    <StatsDrawerFigure
      label={m.label_stats_episodes()}
      value={$details.episodeCount}
      isLoading={$isLoading}
      icon="episodes"
    />
  </StatsBentoTile>

  <!-- The quiet tail: what you gave back to the community, on one line. -->
  <StatsBentoTile span="full">
    <p class="stats-ledger">
      {#each ledger as entry (entry.key)}
        <span class="stats-ledger-entry" class:is-quiet={!entry.value}>
          <span class="stats-ledger-value">
            {#if $isLoading}
              <Skeleton width="var(--ni-24)" height="1lh" />
            {:else if entry.value == null}
              <LockIcon />
            {:else}
              {toHumanCount(entry.value, languageTag())}
            {/if}
          </span>
          <span class="stats-ledger-label">{entry.label}</span>
        </span>
      {/each}
    </p>
  </StatsBentoTile>

  {#snippet links()}
    <AllTimeReviewLink
      href={yearInReviewHref}
      label={m.button_label_year_in_review({ year: `${previousYear}` })}
      text={m.button_text_year_in_review({ year: `${previousYear}` })}
      onclick={() =>
        track({ source: ANALYTICS_SOURCE, target: yearInReviewHref })}
    >
      {#snippet icon()}
        <SparkleIcon />
      {/snippet}
    </AllTimeReviewLink>

    <AllTimeReviewLink
      href={yearToDateHref}
      label={m.button_label_year_to_date()}
      text={m.button_text_year_to_date()}
      onclick={() => track({ source: ANALYTICS_SOURCE, target: yearToDateHref })}
    >
      {#snippet icon()}
        <TrendLineUpIcon />
      {/snippet}
    </AllTimeReviewLink>
  {/snippet}
</StatsDrawerContent>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .stats-ledger {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: var(--ni-4) var(--ni-24);
    margin: 0;
  }

  .stats-ledger-entry {
    display: inline-flex;
    align-items: baseline;
    gap: var(--ni-6);

    &.is-quiet {
      color: var(--color-text-secondary);
    }
  }

  .stats-ledger-value {
    display: inline-flex;

    font-size: var(--font-size-title);
    font-weight: 800;
    font-variant-numeric: tabular-nums;

    :global(svg) {
      width: var(--ni-14);
      height: var(--ni-14);
    }
  }

  .stats-ledger-label {
    @include caption;
    color: var(--color-text-secondary);
  }
</style>
