<script lang="ts">
  import PopupMenu from "$lib/components/buttons/popup/PopupMenu.svelte";
  import CardActionBar from "$lib/components/card/CardActionBar.svelte";
  import CardCover from "$lib/components/card/CardCover.svelte";
  import CardFooter from "$lib/components/card/CardFooter.svelte";
  import { EpisodeIntlProvider } from "$lib/components/episode/EpisodeIntlProvider";
  import { getEpisodeStatus } from "$lib/components/episode/getEpisodeStatus";
  import Link from "$lib/components/link/Link.svelte";
  import LandscapeCard from "$lib/components/media/card/LandscapeCard.svelte";
  import DurationTag from "$lib/components/media/tags/DurationTag.svelte";
  import { TagIntlProvider } from "$lib/components/media/tags/TagIntlProvider";
  import StemTag from "$lib/components/tags/StemTag.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent";
  import { useTrack } from "$lib/features/analytics/useTrack";
  import * as m from "$lib/features/i18n/messages.ts";
  import Spoiler from "$lib/features/spoilers/components/Spoiler.svelte";
  import { useEpisodeSpoilerImage } from "$lib/features/spoilers/useEpisodeSpoilerImage";
  import { useMediaSpoiler } from "$lib/features/spoilers/useMediaSpoiler.ts";
  import { useSpoilerFreeEpisodeTitle } from "$lib/features/spoilers/useSpoilerFreeEpisodeTitle.ts";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import { EpisodeComputedType } from "$lib/requests/models/EpisodeType";
  import { EPISODE_COVER_PLACEHOLDER } from "$lib/utils/assets";
  import { episodeSubtitle } from "$lib/utils/intl/episodeSubtitle";
  import { isUpcoming } from "$lib/utils/media/isUpcoming.ts";
  import { multicast } from "$lib/utils/store/multicast.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import type { ContinueWatchingCardProps } from "./ContinueWatchingCardProps.ts";
  import MediaHoverStrip from "$lib/sections/lists/components/MediaHoverStrip.svelte";
  import type { Snippet } from "svelte";
  import ContinueWatchingCheck from "./ContinueWatchingCheck.svelte";
  import {
    type ContinueWatchingChipIntl,
    toContinueWatchingChip,
  } from "./toContinueWatchingChip.ts";

  const {
    episode,
    show,
    status,
    popupActions,
    urlOverride,
  }: ContinueWatchingCardProps = $props();

  const CHIP_INTL: ContinueWatchingChipIntl = {
    remaining: EpisodeIntlProvider.remainingText,
    duration: EpisodeIntlProvider.durationText,
    finale: EpisodeIntlProvider.finaleText,
    lastOne: () => m.tag_text_last_one(),
    caughtUp: () => m.tag_text_caught_up(),
    seasonDone: (season) => m.tag_text_season_done({ season }),
  };

  const isSpoilerHidden = $derived(
    useMediaSpoiler({ show, media: episode, type: "episode" }).isSpoilerHidden
      .pipe(multicast()),
  );

  const src = $derived(
    useEpisodeSpoilerImage({ episode, show, variant: "next", isSpoilerHidden }),
  );

  const spoilerFreeTitle = $derived(
    useSpoilerFreeEpisodeTitle({ episode, show, isSpoilerHidden }),
  );

  const episodeStatus = $derived(
    getEpisodeStatus(episode.type, {
      isLatestAired: episode.isLatestAired,
      releaseDate: episode.effectiveReleaseDate,
      episodes: episode.episodes,
    }),
  );

  const chip = $derived(
    toContinueWatchingChip({
      remaining: episode.remaining,
      minutesLeft: episode.minutesLeft,
      isFinale: episodeStatus === "finale" || episodeStatus === "new-finale",
      season: episode.season,
      i18n: CHIP_INTL,
    }),
  );

  const progress = $derived(
    episode.total > 0
      ? Math.min(100, Math.round((episode.completed / episode.total) * 100))
      : 0,
  );

  const runtime = $derived(
    isNaN(episode.runtime) ? show.runtime : episode.runtime,
  );
  const hasRuntimeTag = $derived(runtime > 0 && !chip.isCaughtUp);

  const hasEpisodeTitle = $derived(
    episode.type !== EpisodeComputedType.multiple_episodes &&
      episode.type !== EpisodeComputedType.full_season,
  );

  const isHidden = $derived(status === "hidden");
  const hasMarkAsWatched = $derived(!isHidden && !isUpcoming(episode));

  const episodeLink = $derived(
    urlOverride ?? {
      href: UrlBuilder.episodeDrawer(show.slug, episode.season, episode.number),
      noscroll: undefined,
      replacestate: undefined,
    },
  );

  const { track } = useTrack(AnalyticsEvent.SummaryDrilldown);
</script>

{#snippet still()}
  <div class="still">
    <CardCover
      title={show.title}
      src={$src ?? EPISODE_COVER_PLACEHOLDER}
      alt={`${show.title} - ${$spoilerFreeTitle}`}
      tag={chipTag}
    />

    <!-- Its own clipping layer, so the cover keeps its hover outline. -->
    <div class="still-overlay">
      <span class="progress-track" aria-hidden="true">
        <span class="progress-fill"></span>
      </span>
    </div>
  </div>
{/snippet}

{#snippet card(
  coverWrapper?: Snippet<[Snippet]>,
  actionsWrapper?: Snippet<[Snippet]>,
)}
  <LandscapeCard>
    {#if popupActions}
      <CardActionBar>
        {#snippet actions()}
          <PopupMenu
            label={m.button_label_popup_menu({ title: $spoilerFreeTitle })}
            title={$spoilerFreeTitle}
          >
            {#snippet items()}
              {@render popupActions()}
            {/snippet}
          </PopupMenu>
        {/snippet}
      </CardActionBar>

      {@render actionsWrapper?.(popupActions)}
    {/if}

    <Link
      focusable={false}
      href={episodeLink.href}
      noscroll={episodeLink.noscroll}
      replacestate={episodeLink.replacestate}
      onclick={() => track({ source: "continue-watching", type: "episode" })}
    >
      {#if coverWrapper}
        {@render coverWrapper(still)}
      {:else}
        {@render still()}
      {/if}
    </Link>

    <CardFooter action={hasMarkAsWatched ? check : undefined}>
      <Link href={UrlBuilder.show(show.slug)}>
        <p class="trakt-card-title ellipsis">{show.title}</p>
      </Link>

      <p class="trakt-card-subtitle episode-line">
        <bdi dir="ltr">{episodeSubtitle(episode)}</bdi>
        {#if hasEpisodeTitle}
          <span aria-hidden="true">·</span>
          <span class="episode-title">
            <Spoiler media={episode} {show} type="episode">
              {episode.title}
            </Spoiler>
          </span>
        {/if}
      </p>
    </CardFooter>
  </LandscapeCard>
{/snippet}

<div
  class="trakt-continue-watching-card"
  data-status={status}
  class:is-caught-up={chip.isCaughtUp}
  style:--continue-watching-progress="{progress}%"
>
  <MediaHoverStrip media={show} children={card} />
</div>

{#snippet chipTag()}
  <div class="cover-tags">
    {#if hasRuntimeTag}
      <DurationTag i18n={TagIntlProvider} {runtime} type="tag" />
    {/if}
    <StemTag>
      <p class="bold no-wrap">{chip.lead}</p>
      {#if chip.rest}
        <p class="bold" aria-hidden="true">·</p>
        <p class="bold no-wrap">{chip.rest}</p>
      {/if}
    </StemTag>
  </div>
{/snippet}

{#snippet check()}
  <RenderFor audience="authenticated">
    <ContinueWatchingCheck {episode} {show} title={$spoilerFreeTitle} />
  </RenderFor>
{/snippet}

<style lang="scss">
  .trakt-continue-watching-card {
    transition: opacity var(--transition-increment) ease-in-out;

    &.is-caught-up {
      opacity: 0.4;
    }

    &[data-status="hidden"] {
      .still,
      :global(.trakt-card-footer-information) {
        filter: contrast(0.65) grayscale(1);
      }
    }
  }

  .still {
    position: relative;

    :global(.trakt-card-cover) {
      border-radius: var(--border-radius-m);
    }
  }

  .still-overlay {
    position: absolute;
    inset: 0;
    z-index: var(--layer-raised);

    border-radius: var(--border-radius-m);
    overflow: hidden;
    pointer-events: none;

    box-shadow: inset 0 0 0 var(--ni-1)
      color-mix(in srgb, var(--shade-10) 6%, transparent);
  }

  .progress-track {
    position: absolute;
    inset-inline: 0;
    bottom: 0;

    height: var(--ni-3);
    background-color: color-mix(in srgb, var(--shade-10) 16%, transparent);
  }

  .progress-fill {
    position: absolute;
    inset-block: 0;
    inset-inline-start: 0;

    width: var(--continue-watching-progress);
    background-color: var(--shade-10);
    box-shadow: 0 0 calc(2 * var(--ni-4))
      color-mix(in srgb, var(--shade-10) 35%, transparent);

    transition: width 500ms cubic-bezier(0.2, 0.8, 0.2, 1);

    @media (prefers-reduced-motion: reduce) {
      transition: none;
    }
  }

  /* The calendar's tag row: same gap, same cover tag surface. */
  .cover-tags {
    width: 100%;

    display: flex;
    align-items: center;

    gap: var(--gap-micro);

    --color-background-stem-tag: var(--color-background-cover-tag);
    --shadow-stem-tag: var(--shadow-cover-tag);
  }

  /*
    The stock subtitle, laid out so only the episode name gives way when the
    line runs long; the episode number always shows in full.
  */
  .episode-line {
    display: flex;
    gap: var(--ni-6);
    min-width: 0;

    white-space: nowrap;

    > * {
      flex: none;
      font-size: inherit;
      font-weight: inherit;
    }

    .episode-title {
      flex: 0 1 auto;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }
</style>
