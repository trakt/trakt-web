<script lang="ts">
  import BookmarkIcon from "$lib/components/icons/BookmarkIcon.svelte";
  import ClockIcon from "$lib/components/icons/ClockIcon.svelte";
  import CommentIcon from "$lib/components/icons/CommentIcon.svelte";
  import FavoriteIcon from "$lib/components/icons/FavoriteIcon.svelte";
  import ListIcon from "$lib/components/icons/mobile/ListIcon.svelte";
  import TrackIcon from "$lib/components/icons/TrackIcon.svelte";
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import { m } from "$lib/paraglide/messages";
  import type { YirStatsCategory } from "$lib/requests/models/YirDetail";
  import type { YirYear } from "$lib/requests/models/YirYear";
  import { formatNumber } from "$lib/utils/format/formatNumber";
  import YirPageInner from "./YirPageInner.svelte";
  import YirSectionHeader from "./YirSectionHeader.svelte";
  import { toPluralMessage } from "$lib/utils/formatting/string/toPluralMessage.ts";

  type AllStats = YirStatsCategory & {
    listsCounts: { total: number };
  };

  const {
    stats,
    year,
  }: {
    /** `null` renders the loading skeleton (heading stays, numbers shimmer). */
    stats: AllStats | null;
    year: YirYear;
  } = $props();

  const hoursWatched = $derived(stats ? Math.round(stats.minutes.total / 60) : 0);

  const heading = $derived(
    year === "all"
      ? m.yir_section_title_all_time_totals()
      : m.yir_section_title_totals({ year }),
  );

  // The real grid renders six totals; mirror that count while loading.
  const SKELETON_TOTALS = Array.from({ length: 6 }, (_, index) => index);
</script>

<section class="trakt-yir-totals-section" id="section-totals">
  <YirPageInner>
    <YirSectionHeader>
      {heading}
    </YirSectionHeader>

    {#if !stats}
      <div class="yir-stats-grid">
        {#each SKELETON_TOTALS as index (index)}
          <div class="yir-stat yir-stat-skeleton">
            <Skeleton width="var(--ni-96)" height="var(--ni-52)" />
            <Skeleton width="var(--ni-56)" height="var(--font-size-text)" />
          </div>
        {/each}
      </div>
    {:else}
      <div class="yir-stats-grid">
        <div class="yir-stat">
          <span class="yir-stat-number">
            {formatNumber(stats.playCounts.total)}
          </span>
        <span class="yir-stat-unit">
          <span class="yir-stat-icon">
            <TrackIcon state="unwatched" />
          </span>
          {toPluralMessage(stats.playCounts.total, m.yir_unit_play, m.yir_unit_plays)}
        </span>
      </div>

      <div class="yir-stat">
        <span class="yir-stat-number">{formatNumber(hoursWatched)}</span>
        <span class="yir-stat-unit">
          <span class="yir-stat-icon"><ClockIcon /></span>
          {toPluralMessage(hoursWatched, m.yir_unit_hour, m.yir_unit_hours)}
        </span>
      </div>

      <div class="yir-stat">
        <span class="yir-stat-number">
          {formatNumber(stats.collectedCounts.total)}
        </span>
        <span class="yir-stat-unit">
          <span class="yir-stat-icon"><BookmarkIcon state="added" /></span>
          {m.yir_label_collected()}
        </span>
      </div>

      <div class="yir-stat">
        <span class="yir-stat-number">
          {formatNumber(stats.ratingsCounts.total)}
        </span>
        <span class="yir-stat-unit">
          <span class="yir-stat-icon"><FavoriteIcon state="filled" /></span>
          {toPluralMessage(
            stats.ratingsCounts.total,
            m.yir_unit_rating,
            m.yir_unit_ratings,
          )}
        </span>
      </div>

      <div class="yir-stat">
        <span class="yir-stat-number">
          {formatNumber(stats.commentsCounts.total)}
        </span>
        <span class="yir-stat-unit">
          <span class="yir-stat-icon"><CommentIcon style="filled" /></span>
          {toPluralMessage(
            stats.commentsCounts.total,
            m.yir_unit_comment,
            m.yir_unit_comments,
          )}
        </span>
      </div>

      <div class="yir-stat">
        <span class="yir-stat-number">
          {formatNumber(stats.listsCounts.total)}
        </span>
        <span class="yir-stat-unit">
          <span class="yir-stat-icon"><ListIcon /></span>
          {toPluralMessage(stats.listsCounts.total, m.yir_unit_list, m.yir_unit_lists)}
        </span>
      </div>
      </div>
    {/if}
  </YirPageInner>
</section>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-yir-totals-section {
    background-color: var(--color-yir-surface);
    padding-bottom: var(--ni-72);
  }

  .yir-stats-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    column-gap: var(--gap-l);
    row-gap: var(--ni-40);
    padding: 0 20% var(--ni-20) 20%;

    @include for-tablet-sm-and-below {
      padding-inline-start: 10%;
      padding-inline-end: 10%;
    }

    @include for-mobile {
      padding-inline-start: 3%;
      padding-inline-end: 3%;
    }
  }

  .yir-stat {
    text-align: center;
  }

  .yir-stat-skeleton {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--ni-8);
  }

  .yir-stat-number {
    display: block;
    font-size: var(--ni-60);
    font-weight: bold;
    line-height: 1;
    color: var(--color-yir-text-primary);

    @include for-tablet-sm-and-below {
      font-size: var(--ni-44);
    }

    @include for-mobile {
      font-size: var(--ni-30);
    }
  }

  .yir-stat-unit {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--gap-xxs);
    font-size: var(--font-size-text);
    text-transform: uppercase;
    color: var(--color-yir-text-secondary);
    margin-top: 0;
  }

  .yir-stat-icon {
    display: inline-flex;
    align-items: center;

    :global(svg) {
      width: var(--ni-14);
      height: var(--ni-14);
    }
  }
</style>
