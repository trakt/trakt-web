<script lang="ts">
  import { page } from "$app/state";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import type { ShowEntry } from "$lib/requests/models/ShowEntry.ts";
  import { useShowWatchedEpisodes } from "$lib/sections/lists/season/_internal/useShowWatchedEpisodes.ts";
  import { useSeasonEpisodes } from "$lib/sections/lists/stores/useSeasonEpisodes.ts";
  import MarkAsWatchedAction from "$lib/sections/media-actions/mark-as-watched/MarkAsWatchedAction.svelte";
  import { summaryDrawerNavigation } from "$lib/sections/summary/summaryDrawerNavigation.ts";
  import { episodeNumberLabel } from "$lib/utils/intl/episodeNumberLabel.ts";
  import InsightSignalGlyph from "../../media/header/_internal/InsightSignalGlyph.svelte";
  import { toSeasonProgress } from "./toSeasonProgress.ts";
  import {
    toSeasonProgressDetail,
    toSeasonProgressLeftLabel,
  } from "./toSeasonProgressDetail.ts";

  type SeasonProgressBandProps = {
    show: ShowEntry;
    currentSeason: number;
    airedCount: number;
  };

  const { show, currentSeason, airedCount }: SeasonProgressBandProps =
    $props();

  const { buildEpisodeDrawerLink } = summaryDrawerNavigation(
    page.url.searchParams,
  );

  const { list: episodes } = $derived(
    useSeasonEpisodes(show.slug, currentSeason),
  );
  const { watchedBySeason } = $derived(
    useShowWatchedEpisodes({ showId: show.id }),
  );

  const watchedNumbers = $derived(
    $watchedBySeason?.get(currentSeason) ?? new Set<number>(),
  );
  const progress = $derived(
    toSeasonProgress({
      episodes: $episodes,
      airedCount,
      watchedEpisodeNumbers: watchedNumbers,
    }),
  );

  const percent = $derived(Math.round(progress.fraction * 100));
  const isStarted = $derived(progress.watched > 0);

  const headline = $derived.by(() => {
    if (progress.isCaughtUp) return m.tag_text_caught_up();
    if (!isStarted) return m.text_season_not_started();
    return toSeasonProgressLeftLabel(progress.left);
  });

  const subline = $derived(
    progress.aired === 0
      ? null
      : toSeasonProgressDetail(progress, { hasLeftCount: !isStarted || progress.isCaughtUp }) || null,
  );

  const signal = $derived({
    key: "reality" as const,
    color: progress.isCaughtUp
      ? "var(--green-400)"
      : "var(--color-text-primary)",
    glyph: { segments: 1, filled: 0, percent, center: String(percent) },
  });

  const nextEpisode = $derived(
    [...$episodes]
      .sort((a, b) => a.number - b.number)
      .slice(0, Math.max(0, airedCount))
      .find((episode) => !watchedNumbers.has(episode.number)),
  );
</script>

<div class="trakt-season-progress-band" style:--signal-color={signal.color}>
  <div class="band-lead">
    <InsightSignalGlyph {signal} size={80} gap={0} hasCenter />
    <div class="band-text">
      <h3 class="band-headline">{headline}</h3>
      {#if subline}
        <p class="band-subline">{subline}</p>
      {/if}
    </div>
  </div>

  {#if nextEpisode}
    <div class="band-next">
      <Link
        href={buildEpisodeDrawerLink({
          season: nextEpisode.season,
          episode: nextEpisode.number,
        }).href}
        color="inherit"
        underline="none"
      >
        <span class="next-row">
          <span class="next-still" aria-hidden="true">
            {#if nextEpisode.cover.url}
              <CrossOriginImage
                src={nextEpisode.cover.url}
                alt=""
                loading="eager"
              />
            {/if}
          </span>
          <span class="next-text">
            <span class="next-code">
              {episodeNumberLabel({
                seasonNumber: nextEpisode.season,
                episodeNumber: nextEpisode.number,
              })}
            </span>
            <span class="next-title ellipsis">{nextEpisode.title}</span>
          </span>
        </span>
      </Link>
      <RenderFor audience="authenticated">
        <MarkAsWatchedAction
          style="action"
          size="small"
          type="episode"
          title={nextEpisode.title}
          {show}
          media={nextEpisode}
          mode="hybrid"
        />
      </RenderFor>
    </div>
  {/if}
</div>

<style lang="scss">
  .trakt-season-progress-band {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    column-gap: var(--ni-32);
    row-gap: var(--ni-16);

    padding-block-end: var(--ni-24);
    border-block-end: var(--ni-1) solid var(--color-hairline);
  }

  .band-lead {
    display: flex;
    align-items: center;
    gap: var(--ni-16);
    min-inline-size: 0;
  }

  .band-text {
    display: flex;
    flex-direction: column;
    min-inline-size: 0;
  }

  .band-headline {
    margin: 0;

    font-size: 2.25rem;
    font-weight: 800;
    line-height: var(--ni-40);
    letter-spacing: -0.02em;
    color: var(--color-text-primary);
  }

  .band-subline {
    margin: 0;
    font-size: 0.9375rem;
    line-height: var(--ni-20);
    color: var(--color-text-secondary);
  }

  .band-next {
    display: flex;
    align-items: center;
    gap: var(--ni-12);
    min-inline-size: 0;
    max-inline-size: 22rem;

    :global(a) {
      min-inline-size: 0;
    }
  }

  .next-row {
    display: flex;
    align-items: center;
    gap: var(--ni-12);
    min-inline-size: 0;
  }

  .next-still {
    flex: none;

    inline-size: var(--ni-80);
    aspect-ratio: 16 / 9;
    overflow: hidden;

    border-radius: var(--border-radius-s);
    background: color-mix(in srgb, var(--color-foreground) 10%, transparent);

    :global(img) {
      inline-size: 100%;
      block-size: 100%;
      object-fit: cover;
    }
  }

  .next-text {
    display: flex;
    flex-direction: column;
    min-inline-size: 0;
  }

  .next-code {
    font-size: var(--font-size-text-small);
    color: var(--color-text-secondary);
  }

  .next-title {
    font-weight: 700;
  }
</style>
