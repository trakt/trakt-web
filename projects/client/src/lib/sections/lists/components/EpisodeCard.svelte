<script lang="ts">
  import PopupMenu from "$lib/components/buttons/popup/PopupMenu.svelte";
  import CardActionBar from "$lib/components/card/CardActionBar.svelte";
  import CardCover from "$lib/components/card/CardCover.svelte";
  import CardFooter from "$lib/components/card/CardFooter.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import LandscapeCard from "$lib/components/media/card/LandscapeCard.svelte";
  import PortraitCard from "$lib/components/media/card/PortraitCard.svelte";
  import IndicatorTags from "$lib/components/tags/IndicatorTags.svelte";
  import Tooltip from "$lib/components/tooltip/Tooltip.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent";
  import { useTrack } from "$lib/features/analytics/useTrack";
  import * as m from "$lib/features/i18n/messages.ts";
  import Spoiler from "$lib/features/spoilers/components/Spoiler.svelte";
  import { useEpisodeSpoilerImage } from "$lib/features/spoilers/useEpisodeSpoilerImage";
  import { useMediaSpoiler } from "$lib/features/spoilers/useMediaSpoiler.ts";
  import { useSpoilerFreeEpisodeTitle } from "$lib/features/spoilers/useSpoilerFreeEpisodeTitle.ts";
  import { trackTextOverflow } from "$lib/utils/actions/trackTextOverflow.ts";
  import {
    EPISODE_COVER_PLACEHOLDER,
    MEDIA_POSTER_PLACEHOLDER,
  } from "$lib/utils/assets";
  import { episodeNumberLabel } from "$lib/utils/intl/episodeNumberLabel";
  import { episodeSubtitle } from "$lib/utils/intl/episodeSubtitle";
  import { toDottedSubtitle } from "$lib/utils/intl/toDottedSubtitle.ts";
  import { multicast } from "$lib/utils/store/multicast.ts";
  import { writable } from "$lib/utils/store/WritableSubject.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import type { EpisodeCardProps } from "./models/EpisodeCardProps";

  const {
    popupActions: externalPopupActions,
    badge,
    action,
    tag,
    episode,
    media: show,
    source,
    indicators,
    coverWrapper,
    ...rest
  }: EpisodeCardProps = $props();

  const isShowContext = $derived("context" in rest && rest.context === "show");

  const isSpoilerHidden = $derived(
    useMediaSpoiler({ show, media: episode, type: "episode" }).isSpoilerHidden
      .pipe(multicast()),
  );

  const src = $derived(
    useEpisodeSpoilerImage({
      episode,
      show,
      variant: rest.variant,
      isSpoilerHidden,
    }),
  );

  const spoilerFreeTitle = $derived(
    useSpoilerFreeEpisodeTitle({ episode, show, isSpoilerHidden }),
  );

  const episodeLink = $derived(
    rest.urlOverride ?? {
      href: UrlBuilder.episodeDrawer(show.slug, episode.season, episode.number),
      noscroll: undefined,
      replacestate: undefined,
    },
  );

  const hasDottedSubtitle = $derived(
    rest.variant === "activity" && rest.subtitleFormat === "dots",
  );
  const subtitleLabel = $derived(
    hasDottedSubtitle
      ? toDottedSubtitle(episodeSubtitle(episode))
      : episodeSubtitle(episode),
  );
  const titleSeparator = $derived(hasDottedSubtitle ? "·" : "-");

  const { track } = useTrack(AnalyticsEvent.SummaryDrilldown);

  const isTitleTruncated = writable(false);
</script>

{#snippet posterCover()}
  <CardCover
    title={show.title}
    src={show.poster.url.thumb ?? MEDIA_POSTER_PLACEHOLDER}
    alt={`${show.title} - ${$spoilerFreeTitle}`}
    {badge}
  />
{/snippet}

{#snippet landscapeCover()}
  <CardCover
    title={show.title}
    src={$src ?? EPISODE_COVER_PLACEHOLDER}
    fallback={show.cover.url.thumb}
    alt={`${show.title} - ${$spoilerFreeTitle}`}
    {badge}
    {tag}
  />
{/snippet}

{#snippet popupActions()}
  {#if externalPopupActions}
    <CardActionBar>
      {#snippet actions()}
        <PopupMenu
          label={m.button_label_popup_menu({ title: $spoilerFreeTitle })}
          title={$spoilerFreeTitle}
        >
          {#snippet items()}
            {@render externalPopupActions()}
          {/snippet}
        </PopupMenu>
      {/snippet}
    </CardActionBar>
  {/if}
{/snippet}

{#if rest.variant === "list-item"}
  <PortraitCard>
    {@render popupActions()}

    <Link
      focusable={false}
      href={episodeLink.href}
      noscroll={episodeLink.noscroll}
      replacestate={episodeLink.replacestate}
      onclick={() => source && track({ source, type: "episode" })}
    >
      {#if coverWrapper}
        {@render coverWrapper(posterCover)}
      {:else}
        {@render posterCover()}
      {/if}

      {#if indicators}
        <IndicatorTags>
          {@render indicators()}
        </IndicatorTags>
      {/if}
    </Link>

    <CardFooter {tag} />
  </PortraitCard>
{:else}
  <LandscapeCard>
    {@render popupActions()}

    <Link
      focusable={false}
      href={episodeLink.href}
      noscroll={episodeLink.noscroll}
      replacestate={episodeLink.replacestate}
      onclick={() => source && track({ source, type: "episode" })}
    >
      {#if coverWrapper}
        {@render coverWrapper(landscapeCover)}
      {:else}
        {@render landscapeCover()}
      {/if}

      {#if indicators}
        <IndicatorTags>
          {@render indicators()}
        </IndicatorTags>
      {/if}
    </Link>

    <CardFooter {action}>
      {#if isShowContext}
        <Tooltip
          content={$spoilerFreeTitle}
          disabled={!$isTitleTruncated || $isSpoilerHidden}
          openOnTap
        >
          <p
            class="trakt-card-title ellipsis"
            use:trackTextOverflow={isTitleTruncated}
          >
            <Spoiler media={episode} {show} type="episode">
              {episode.title}
            </Spoiler>
          </p>
        </Tooltip>
        <p class="trakt-card-subtitle ellipsis">
          <bdi dir="ltr">{episodeNumberLabel({
            seasonNumber: episode.season,
            episodeNumber: episode.number,
          })}</bdi>
        </p>
      {/if}

      {#if !isShowContext}
        <Link href={UrlBuilder.show(show.slug)}>
          <p class="trakt-card-title ellipsis">
            {show.title}
          </p>
        </Link>
        <p class="trakt-card-subtitle ellipsis">
          <bdi dir="ltr">{subtitleLabel}</bdi>
          {#if !["multiple_episodes", "full_season"].includes(episode.type)}
            <Spoiler media={episode} {show} type="episode">
              {titleSeparator} {episode.title}
            </Spoiler>
          {/if}
        </p>
      {/if}
    </CardFooter>
  </LandscapeCard>
{/if}

<style lang="scss">
  .trakt-card-title {
    min-width: 0;
  }
</style>
