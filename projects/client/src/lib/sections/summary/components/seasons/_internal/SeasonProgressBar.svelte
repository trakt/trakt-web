<script lang="ts">
  import DistributionBar from "$lib/components/charts/DistributionBar.svelte";
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { SeasonProgressBarProps } from "./SeasonProgressBarProps.ts";
  import { toSeasonProgress } from "./toSeasonProgress.ts";
  import { toSeasonProgressDetail } from "./toSeasonProgressDetail.ts";

  const {
    seasonNumber,
    episodes,
    airedCount,
    watchedEpisodeNumbers,
    loading = false,
  }: SeasonProgressBarProps = $props();

  const progress = $derived(
    toSeasonProgress({ episodes, airedCount, watchedEpisodeNumbers }),
  );

  const heading = $derived(
    seasonNumber === 0
      ? m.section_title_specials_progress()
      : m.section_title_season_progress({ number: seasonNumber }),
  );

  const standing = $derived(
    progress.isCaughtUp
      ? m.text_season_complete()
      : m.text_season_progress_watched_count({
          watched: progress.watched,
          total: progress.aired,
        }),
  );

  const detail = $derived(toSeasonProgressDetail(progress));
</script>

<div class="trakt-season-progress-bar" class:is-caught-up={progress.isCaughtUp}>
  <div class="progress-head">
    <span class="progress-heading">{heading}</span>
    {#if loading}
      <div class="progress-standing-skeleton">
        <Skeleton width="var(--ni-80)" height="var(--ni-14)" />
      </div>
    {:else}
      <span class="progress-standing">{standing}</span>
    {/if}
  </div>

  <div class="progress-track">
    <DistributionBar
      fraction={loading ? 0 : progress.fraction}
      fillStyle="flat"
      color="var(--color-text-primary)"
      label={loading ? heading : standing}
    />
  </div>

  <p class="progress-detail small secondary">
    {#if loading}
      <Skeleton width="var(--ni-180)" height="var(--ni-12)" />
    {:else}
      {detail}
    {/if}
  </p>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  /*
    One solid bar for the season, watched over aired: a row of ticks falls
    apart once a season runs to hundreds of episodes. The fill stays neutral,
    the text colour, so the bar never competes with the purple actions.
  */
  .trakt-season-progress-bar {
    display: flex;
    flex-direction: column;
    gap: var(--ni-10);
  }

  .progress-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--gap-xs);

    min-height: var(--ni-16);
  }

  /* Set on the spans themselves: the global sheet sizes every bare span. */
  .progress-heading {
    @include label;
    color: var(--color-text-secondary);
  }

  .progress-standing {
    flex-shrink: 0;

    font-size: var(--font-size-text-small);
    font-weight: 600;
    line-height: var(--ni-16);
    font-variant-numeric: tabular-nums;
    color: var(--color-text-primary);
  }

  /* A text-less box would hang off the heading's baseline and grow the row. */
  .progress-standing-skeleton {
    align-self: center;
    flex-shrink: 0;
  }

  .progress-track {
    --distribution-bar-thickness: var(--ni-6);
    --distribution-bar-track: color-mix(
      in srgb,
      var(--color-foreground) 14%,
      transparent
    );
    --viz-bar-radius: var(--border-radius-pill);
  }

  .progress-detail {
    display: flex;
    align-items: center;

    min-height: var(--ni-18);
    line-height: var(--ni-18);
  }
</style>
