<script lang="ts">
  import SparkleIcon from "$lib/components/icons/SparkleIcon.svelte";
  import TrendLineUpIcon from "$lib/components/icons/TrendLineUpIcon.svelte";
  import StemTag from "$lib/components/tags/StemTag.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import { useIsMe } from "$lib/features/auth/stores/useIsMe";
  import { languageTag } from "$lib/features/i18n";
  import * as m from "$lib/features/i18n/messages.ts";
  import { getPreviousMonth } from "$lib/utils/date/getPreviousMonth";
  import { toHumanMonth } from "$lib/utils/formatting/date/toHumanMonth";
  import { toHumanCount } from "$lib/utils/formatting/number/toHumanCount.ts";
  import { ratio } from "$lib/utils/number/ratio.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import { useMonthToDate } from "../../../stores/useMonthToDate.ts";
  import AllTimeReviewLink from "../AllTimeReviewLink.svelte";
  import MonthRhythm from "./MonthRhythm.svelte";
  import StatsBentoTile from "$lib/components/kpi/StatsBentoTile.svelte";
  import StatsDrawerContent from "./StatsDrawerContent.svelte";
  import StatsDrawerFigure from "./StatsDrawerFigure.svelte";

  const ANALYTICS_SOURCE = "month-stats";

  const { slug }: { slug: string } = $props();

  const { isMe } = $derived(useIsMe(slug));
  const { monthToDate, isLoading } = $derived(useMonthToDate({ slug }));

  const now = new Date();
  const previousMonth = getPreviousMonth(now);
  const previousMonthName = toHumanMonth(previousMonth, languageTag());
  const currentYear =
    now.getUTCMonth() === 0 ? now.getUTCFullYear() - 1 : now.getUTCFullYear();

  const monthInReviewHref = $derived(
    UrlBuilder.users(slug).monthInReview(
      previousMonth.getFullYear(),
      previousMonth.getMonth() + 1,
    ),
  );
  const yearToDateHref = $derived(
    UrlBuilder.users(slug).yearToDate(currentYear),
  );

  const { track } = useTrack(AnalyticsEvent.Link);

  const monthStart = new Date(now.getUTCFullYear(), now.getUTCMonth(), 1);
  const daysInMonth = new Date(
    now.getUTCFullYear(),
    now.getUTCMonth() + 1,
    0,
  ).getDate();
  const monthName = toHumanMonth(monthStart, languageTag());

  const hours = $derived(Math.round($monthToDate.minuteCount / 60));
  const minutesPerDay = $derived(
    Math.round($monthToDate.minuteCount / now.getUTCDate()),
  );
  const movieShare = $derived(
    Math.round(
      ratio({
        value: $monthToDate.movieCount,
        total: $monthToDate.playCount,
      }) * 100,
    ),
  );

  // Ratings this month are only known for your own account.
  const hasRatings = $derived($isMe && $monthToDate.ratingCount != null);
</script>

<StatsDrawerContent
  hasLockedStats={false}
  isLoading={$isLoading}
  upsellSource={ANALYTICS_SOURCE}
>
  <StatsBentoTile span="full">
    <StatsDrawerFigure
      label={m.label_stats_hours_in_month({ month: monthName })}
      value={hours}
      isLoading={$isLoading}
      size="large"
    />

    {#snippet aside()}
      {#if !$isLoading && minutesPerDay > 0}
        <StemTag>
          <p class="bold tag">
            {m.text_stats_minutes_a_day({
              count: toHumanCount(minutesPerDay, languageTag()),
            })}
          </p>
        </StemTag>
      {/if}
    {/snippet}

    {#snippet chart()}
      <MonthRhythm
        dailyPlays={$isLoading ? [] : $monthToDate.dailyPlays}
        {daysInMonth}
        {monthStart}
        label={m.label_stats_daily_plays_chart({ month: monthName })}
      />
    {/snippet}
  </StatsBentoTile>

  <StatsBentoTile>
    <StatsDrawerFigure
      label={m.label_stats_episodes()}
      value={$monthToDate.episodeCount}
      isLoading={$isLoading}
      icon="episodes"
      note={$monthToDate.showCount
        ? m.text_stats_across_shows({
          count: toHumanCount($monthToDate.showCount, languageTag()),
        })
        : undefined}
    />
  </StatsBentoTile>

  <StatsBentoTile>
    <StatsDrawerFigure
      label={m.label_stats_movies()}
      value={$monthToDate.movieCount}
      isLoading={$isLoading}
      icon="movies"
      note={movieShare
        ? m.text_stats_share_of_plays({ percent: `${movieShare}` })
        : undefined}
    />
  </StatsBentoTile>

  {#if hasRatings}
    <StatsBentoTile>
      <StatsDrawerFigure
        label={m.label_stats_ratings()}
        value={$monthToDate.ratingCount ?? 0}
        isLoading={$isLoading}
        icon="ratings"
        note={m.text_stats_given_this_month()}
      />
    </StatsBentoTile>
  {/if}

  <StatsBentoTile span={hasRatings ? "half" : "full"}>
    <StatsDrawerFigure
      label={m.label_stats_shows()}
      value={$monthToDate.showCount}
      isLoading={$isLoading}
      icon="started"
      note={$monthToDate.showCount ? m.text_stats_shows_on_the_go() : undefined}
    />
  </StatsBentoTile>

  {#snippet links()}
    <AllTimeReviewLink
      href={monthInReviewHref}
      label={m.button_label_month_in_review({ month: previousMonthName })}
      text={m.button_text_month_in_review({ month: previousMonthName })}
      onclick={() =>
        track({ source: ANALYTICS_SOURCE, target: monthInReviewHref })}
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
