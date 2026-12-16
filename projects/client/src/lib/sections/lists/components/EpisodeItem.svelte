<script lang="ts">
  import { EpisodeIntlProvider } from "$lib/components/episode/EpisodeIntlProvider";
  import { getEpisodeStatus } from "$lib/components/episode/getEpisodeStatus";
  import EpisodeDurationTag from "$lib/components/episode/tags/EpisodeDurationTag.svelte";
  import EpisodeRemainingTag from "$lib/components/episode/tags/EpisodeRemainingTag.svelte";
  import EpisodeStatusTag from "$lib/components/episode/tags/EpisodeStatusTag.svelte";
  import ShowProgressTag from "$lib/components/episode/tags/ShowProgressTag.svelte";
  import ActivityTag from "$lib/components/media/tags/ActivityTag.svelte";
  import AirDateTag from "$lib/components/media/tags/AirDateTag.svelte";
  import DurationTag from "$lib/components/media/tags/DurationTag.svelte";
  import { TagIntlProvider } from "$lib/components/media/tags/TagIntlProvider";
  import TagBar from "$lib/components/tags/TagBar.svelte";
  import TextTag from "$lib/components/tags/TextTag.svelte";
  import { useSpoilerFreeEpisodeTitle } from "$lib/features/spoilers/useSpoilerFreeEpisodeTitle.ts";
  import { useLargeScreen } from "$lib/features/large-screen-cards/useLargeScreen.ts";
  import { resolveSummaryCardLayout } from "$lib/sections/lists/utils/resolveSummaryCardLayout.ts";
  import { useLargeScreenCards } from "$lib/features/large-screen-cards/useLargeScreenCards.ts";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import MarkAsWatchedAction from "$lib/sections/media-actions/mark-as-watched/MarkAsWatchedAction.svelte";
  import { useIsWatched } from "$lib/sections/media-actions/mark-as-watched/useIsWatched";
  import { episodeNumberLabel } from "$lib/utils/intl/episodeNumberLabel";
  import type { Snippet } from "svelte";
  import ActivityDateTag from "./_internal/ActivityDateTag.svelte";
  import MediaHoverCard from "./_internal/MediaHoverCard.svelte";
  import MediaHoverStrip from "./MediaHoverStrip.svelte";
  import { resolveItemCardStyle } from "$lib/sections/lists/utils/resolveItemCardStyle.ts";
  import SummaryCardRating from "./SummaryCardRating.svelte";
  import EpisodeCard from "./EpisodeCard.svelte";
  import MediaSummaryCard from "./MediaSummaryCard.svelte";
  import type { EpisodeCardProps } from "./models/EpisodeCardProps";
  import PosterTags from "$lib/components/media/tags/PosterTags.svelte";
  import { isUpcoming } from "$lib/utils/media/isUpcoming.ts";

  const { sortTag, ...props }: EpisodeCardProps & { sortTag?: Snippet } =
    $props();

  const isFuture = $derived(isUpcoming(props.episode));
  const isActivity = $derived(props.variant === "activity");
  const isHidden = $derived(props.status === "hidden");
  const isListItem = $derived(props.variant === "list-item");

  const isLargeScreenCards = useLargeScreenCards();
  const isLargeScreen = useLargeScreen();

  const style = $derived(props.style ?? "cover");
  const resolvedStyle = $derived(
    resolveItemCardStyle(style, $isLargeScreenCards),
  );
  const summaryCardLayout = $derived(
    resolveSummaryCardLayout({ style, isLargeScreen: $isLargeScreen }),
  );

  const isLargeNext = $derived(
    summaryCardLayout === "large" && resolvedStyle === "summary" &&
      props.variant === "next",
  );

  const hasHoverCard = $derived(
    resolvedStyle === "cover" && style === "summary" &&
      (isListItem || isActivity || props.variant === "next"),
  );

  const runtime = $derived(
    isNaN(props.episode.runtime) ? props.media.runtime : props.episode.runtime,
  );

  const status = $derived(
    getEpisodeStatus(props.episode.type, {
      isLatestAired:
        props.variant === "next" ? props.episode.isLatestAired : undefined,
      releaseDate: props.episode.effectiveReleaseDate,
      episodes: props.episode.episodes,
    }),
  );

  const { isWatched } = $derived(
    useIsWatched({ type: "episode", media: props.episode, show: props.media }),
  );

  const spoilerFreeTitle = $derived(
    useSpoilerFreeEpisodeTitle({
      episode: props.episode,
      show: props.media,
    }),
  );

  const hoverSubtitle = $derived($spoilerFreeTitle || undefined);

  const hasSingleEpisodeRuntime = $derived(
    !["multiple_episodes", "full_season"].includes(props.episode.type),
  );

  const hasMarkAsWatched = $derived.by(() => {
    if (isListItem || isFuture || isHidden || isActivity) {
      return false;
    }

    return props.variant === "next" || !$isWatched;
  });

  const hasIndicators = $derived.by(() => {
    const standAloneVariants: ReadonlyArray<string> = [
      "list-item",
      "default",
      "calendar",
    ];

    return standAloneVariants.includes(props.variant) ? $isWatched : false;
  });
</script>

{#snippet indicatorTags()}
  <PosterTags isWatched={$isWatched} isWatchlisted={false} />
{/snippet}

{#snippet action()}
  {#if props.action}
    {@render props.action()}
  {:else}
    {#if hasMarkAsWatched}
      <RenderFor audience="authenticated">
        <MarkAsWatchedAction
          mode={props.variant === "next" && props.context !== "show"
            ? "act"
            : "hybrid"}
          style="action"
          type="episode"
          size="small"
          title={$spoilerFreeTitle}
          media={props.episode}
          show={props.media}
          onWatched={props.onWatched}
        />
      </RenderFor>
    {/if}

    {#if style === "summary" && isListItem}
      <SummaryCardRating item={props.episode} />
    {/if}
  {/if}
{/snippet}

{#snippet activityDateTag()}
  {#if props.variant === "activity"}
    <ActivityDateTag date={props.date} activityType={props.activityType} />
  {/if}
{/snippet}

{#snippet runtimeDetailsTag()}
  <DurationTag i18n={TagIntlProvider} {runtime} />
{/snippet}

{#snippet tag()}
  <div class="trakt-episode-tag">
    {#if props.tag}
      {@render props.tag()}
    {:else}
      {#if ["default"].includes(props.variant)}
        <DurationTag i18n={TagIntlProvider} {runtime} type="tag" />
      {/if}

      {#if props.variant === "next"}
        {#snippet statusTag()}
          <EpisodeStatusTag
            i18n={EpisodeIntlProvider}
            episodeType={props.episode.type}
            episodes={props.episode.episodes}
            isLatestAired={props.episode.isLatestAired}
            releaseDate={props.episode.effectiveReleaseDate}
            announceKey={props.source === "continue-watching"
              ? `episode-${props.episode.id}`
              : undefined}
          />
        {/snippet}

        {#snippet progressTags()}
          <EpisodeRemainingTag
            i18n={EpisodeIntlProvider}
            remaining={props.episode.remaining}
          />
          <EpisodeDurationTag
            i18n={EpisodeIntlProvider}
            minutesLeft={props.episode.minutesLeft}
          />
        {/snippet}

        <ShowProgressTag
          i18n={TagIntlProvider}
          progress={props.episode.completed}
          total={props.episode.total}
          tags={status ? statusTag : progressTags}
          {runtime}
          hasRuntime={!isLargeNext}
        />
      {/if}

      {#if props.variant === "upcoming"}
        <AirDateTag
          i18n={TagIntlProvider}
          airDate={props.episode.effectiveReleaseDate}
          type="tag"
        />
      {/if}

      {#if props.variant === "upcoming" || props.variant === "calendar"}
        <EpisodeStatusTag
          i18n={EpisodeIntlProvider}
          episodeType={props.episode.type}
          episodes={props.episode.episodes}
          releaseDate={props.episode.effectiveReleaseDate}
          type="tag"
        />
      {/if}

      {#if props.variant === "activity"}
        <ActivityTag
          i18n={TagIntlProvider}
          activityDate={props.date}
          type="tag"
        />
      {/if}

      {#if isListItem}
        <TagBar>
          <AirDateTag
            i18n={TagIntlProvider}
            airDate={props.episode.effectiveReleaseDate}
            type="text"
          />
          <TextTag>
            <p class="bold capitalize no-wrap">
              <bdi dir="ltr">{episodeNumberLabel({
                seasonNumber: props.episode.season,
                episodeNumber: props.episode.number,
              })}</bdi>
            </p>
          </TextTag>
        </TagBar>
      {/if}
    {/if}
  </div>
{/snippet}

{#snippet card()}
  {#if resolvedStyle === "summary"}
    <MediaSummaryCard
      {...props.variant === "activity"
        ? {
            variant: "activity" as const,
            activityType: props.activityType,
            date: props.date,
          }
        : {
            variant: "default" as const,
            tag,
            context: "context" in props ? props.context : undefined,
            coverUrl: "coverUrl" in props ? props.coverUrl : undefined,
          }}
      episode={props.episode}
      source={props.source}
      media={{
        ...props.media,
        episode: {
          count: 0,
        },
      }}
      popupActions={props.popupActions}
      urlOverride={props.urlOverride}
      layout={summaryCardLayout}
      detailsTag={isLargeNext ? runtimeDetailsTag : undefined}
      badge={action}
      {sortTag}
      type="episode"
      indicators={hasIndicators ? indicatorTags : undefined}
    />
  {/if}

  {#snippet episodeCard(
    coverWrapper?: Snippet<[Snippet]>,
    actionsWrapper?: Snippet<[Snippet]>,
  )}
    <EpisodeCard
      {...props}
      {tag}
      {action}
      urlOverride={props.urlOverride}
      {coverWrapper}
      {actionsWrapper}
      indicators={hasIndicators ? indicatorTags : undefined}
    />
  {/snippet}

  {#if resolvedStyle === "cover"}
    {#if hasHoverCard}
      <MediaHoverCard
        media={props.media}
        title={isListItem ? props.media.title : undefined}
        subtitle={isListItem ? hoverSubtitle : undefined}
        hasOverview={false}
        bottomTag={props.variant === "next"
          ? tag
          : undefined}
        ratingTag={isActivity ? activityDateTag : undefined}
        hasRating={isListItem}
        runtime={isActivity && hasSingleEpisodeRuntime ? runtime : undefined}
        children={episodeCard}
      />
    {:else if isListItem || !props.popupActions}
      {@render episodeCard()}
    {:else}
      <MediaHoverStrip media={props.media} children={episodeCard} />
    {/if}
  {/if}
{/snippet}

{#if props.status === "hidden"}
  <trakt-hidden-show>
    {@render card()}
  </trakt-hidden-show>
{:else}
  {@render card()}
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index.scss" as *;

  trakt-hidden-show {
    :global(.trakt-card-footer-information),
    :global(.trakt-card-cover),
    :global(.trakt-summary-item) {
      filter: contrast(0.65) grayscale(1);
    }
  }

  .trakt-episode-tag {
    width: 100%;

    display: flex;
    align-items: center;

    gap: var(--gap-micro);

    --color-background-stem-tag: var(--color-background-cover-tag);
    --shadow-stem-tag: var(--shadow-cover-tag);
  }
</style>
