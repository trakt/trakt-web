<script lang="ts">
  import { fromRune } from "$lib/utils/store/fromRune.svelte.ts";
  import { beforeNavigate } from "$app/navigation";
  import { page } from "$app/state";
  import { onMount } from "svelte";
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag";
  import RenderForFeature from "$lib/guards/RenderForFeature.svelte";
  import type { MediaVideo } from "$lib/requests/models/MediaVideo";
  import type { Season } from "$lib/requests/models/Season";
  import type { RealityCheckVariant } from "$lib/requests/models/RealityCheckVariant.ts";
  import type { SentimentAnalysis } from "$lib/requests/models/SentimentAnalysis";
  import type { StreamOn } from "$lib/requests/models/StreamOn";
  import type { ShowEntry } from "$lib/requests/models/ShowEntry";
  import type { YouTubeSpecial } from "$lib/requests/models/YouTubeSpecial.ts";
  import type { MediaSocialQueryTarget } from "$lib/requests/queries/media/mediaSocialQuery.ts";
  import RewatchingDrawerHost from "$lib/sections/media-actions/rewatching/RewatchingDrawerHost.svelte";
  import WhereToWatchDrawerHost from "$lib/sections/lists/where-to-watch/WhereToWatchDrawerHost.svelte";
  import { episodeActivityTitle } from "$lib/utils/intl/episodeActivityTitle.ts";
  import { SummaryDrawers } from "$lib/sections/summary/SummaryDrawers.ts";
  import { summaryDrawerNavigation } from "$lib/sections/summary/summaryDrawerNavigation.ts";
  import ShowCastDrawerHost from "./components/cast/ShowCastDrawerHost.svelte";
  import CastDrawerHost from "./components/cast/CastDrawerHost.svelte";
  import GlanceDrawerHost from "./components/media/header/GlanceDrawerHost.svelte";
  import type { CommentsProps } from "./components/comments/CommentsProps";
  import CommentsDrawerHost from "./components/comments/drawers/CommentsDrawerHost.svelte";
  import ReviewDrawerHost from "./components/comments/drawers/ReviewDrawerHost.svelte";
  import DetailsDrawer from "./components/details/DetailsDrawer.svelte";
  import EpisodeDrawerHost from "./components/episode-drawer/EpisodeDrawerHost.svelte";
  import type { MediaDetailsProps } from "./components/details/MediaDetailsProps";
  import HistoryDrawerHost from "./components/history/HistoryDrawerHost.svelte";
  import NotesDrawerHost from "./components/notes/NotesDrawerHost.svelte";
  import RatingsDrawer from "./components/rating/RatingsDrawer.svelte";
  import MovieLoreDrawerHost from "./components/movie-lore/MovieLoreDrawerHost.svelte";
  import SeasonRecapDrawerHost from "./components/recap/SeasonRecapDrawerHost.svelte";
  import SeasonsDrawerHost from "./components/seasons/SeasonsDrawerHost.svelte";
  import { useMatch } from "./components/sentiment/useMatch.ts";
  import { toInsightsOpenSource } from "./components/sentiment/toInsightsOpenSource.ts";
  import type { InsightsOpenSource } from "./components/sentiment/models/InsightsOpenSource.ts";
  import SentimentDrawer from "./components/sentiment/SentimentDrawer.svelte";
  import SocialDrawerHost from "./components/social/SocialDrawerHost.svelte";
  import SoundtrackDrawerHost from "./components/soundtrack/SoundtrackDrawerHost.svelte";
  import TriviaDrawerHost from "./components/trivia/TriviaDrawerHost.svelte";
  import AwardsDrawerHost from "./components/awards/AwardsDrawerHost.svelte";
  import VideoDrawerHost from "./components/videos/VideoDrawerHost.svelte";

  const {
    sentiment,
    realityCheck,
    videos,
    seasons,
    currentSeason,
    streamOn,
    youtubeSpecial,
    ...details
  }: {
    sentiment?: SentimentAnalysis | null | undefined;
    realityCheck?: RealityCheckVariant | null | undefined;
    videos?: MediaVideo[];
    seasons?: Season[];
    currentSeason?: number;
    streamOn?: StreamOn;
    youtubeSpecial?: YouTubeSpecial | Nil;
  } & MediaDetailsProps = $props();

  const {
    drawer,
    close,
    closeCommentDrawer,
    sourceCommentId,
    showSourceReplies,
    sourceEpisode,
  } = $derived(summaryDrawerNavigation(page.url.searchParams));

  let insightsSource: InsightsOpenSource = $state("link");
  beforeNavigate(({ type }) => {
    const source = toInsightsOpenSource(type);
    if (!source) {
      return;
    }

    insightsSource = source;
  });

  const navigationOnEntry = summaryDrawerNavigation(
    new URLSearchParams(page.url.search),
  );
  const commentIdOnEntry = navigationOnEntry.drawer === SummaryDrawers.Comments
    ? navigationOnEntry.sourceCommentId
    : undefined;

  let isResolvingEntryComment = $state(commentIdOnEntry != null);

  onMount(async () => {
    if (commentIdOnEntry == null) {
      return;
    }

    await navigationOnEntry.openReviewDrawer({
      id: commentIdOnEntry,
      showReplies: navigationOnEntry.showSourceReplies,
    });
    isResolvingEntryComment = false;
  });

  const isSingleCommentOpen = $derived(
    sourceCommentId != null &&
      (drawer === SummaryDrawers.Review ||
        drawer === SummaryDrawers.Episode),
  );

  const commentsProps = $derived.by((): CommentsProps => {
    if (details.type === "episode") {
      return {
        media: details.show,
        type: "episode",
        season: details.episode.season,
        episode: details.episode.number,
        id: details.episode.id,
      };
    }
    return { media: details.media, type: details.type };
  });

  const mediaSlug = $derived(
    details.type === "episode" ? details.show.slug : details.media.slug,
  );

  const media = $derived("media" in details ? details.media : undefined);

  const showEntry = $derived.by(() => {
    if (details.type === "episode") return details.show;
    if (details.media.type === "show") return details.media as ShowEntry;
  });

  const movieEntry = $derived(
    details.type === "movie" ? details.media : undefined,
  );

  const loreEntry = $derived.by(() => {
    if (drawer === SummaryDrawers.MovieLore) return movieEntry;
    if (drawer === SummaryDrawers.ShowLore && details.type === "show") {
      return showEntry;
    }
  });

  const whereToWatchTarget = $derived(
    details.type === "episode"
      ? {
          type: "episode" as const,
          media: details.show,
          episode: details.episode,
        }
      : { type: details.type, media: details.media },
  );

  const socialTarget = $derived.by((): MediaSocialQueryTarget => {
    if (details.type === "episode") {
      return {
        type: "episode",
        slug: details.show.slug,
        season: details.episode.season,
        episode: details.episode.number,
      };
    }

    return { type: details.type, slug: details.media.slug };
  });

  const { match } = useMatch(fromRune(() => ({
    type: details.type === "show" ? "show" : "movie",
    id: media?.id ?? 0,
    enabled: details.type !== "episode" && media !== undefined,
  })));

  const hasInsights = $derived(
    details.type !== "episode" &&
      (sentiment !== null || realityCheck !== null || $match !== null),
  );

  const castHeroTitle = $derived(
    details.type === "episode" ? details.show : details.media,
  );
  const castHero = $derived({
    src: castHeroTitle.cover.url.medium,
    alt: castHeroTitle.title,
  });

  const socialTitle = $derived.by(() =>
    details.type === "episode"
      ? episodeActivityTitle(details.episode, details.show)
      : details.media.title,
  );
</script>

{#if drawer === SummaryDrawers.Sentiment && hasInsights && media}
  <SentimentDrawer
    {sentiment}
    {realityCheck}
    {media}
    source={insightsSource}
    onClose={close}
  />
{/if}

{#if drawer === SummaryDrawers.Details}
  <DetailsDrawer {...details} onClose={close} />
{/if}

{#if details.type === "show"}
  {#if drawer === SummaryDrawers.Cast}
    <ShowCastDrawerHost
      slug={mediaSlug}
      crew={details.crew}
      spoiler={{ type: "show", media: details.media }}
      hero={castHero}
      onClose={close}
    />
  {/if}
{:else if drawer === SummaryDrawers.Cast}
  <CastDrawerHost
    crew={details.crew}
    type={details.type}
    spoiler={details.type === "episode"
      ? { type: "episode", media: details.episode, show: details.show }
      : undefined}
    hero={castHero}
    onClose={close}
  />
{/if}

{#if drawer === SummaryDrawers.Videos && videos?.length}
  <VideoDrawerHost {videos} slug={mediaSlug} onClose={close} />
{/if}

{#if drawer === SummaryDrawers.Trivia && media}
  <TriviaDrawerHost {media} onClose={close} />
{/if}

<RenderForFeature flag={FeatureFlag.Awards} audience="director">
  {#snippet enabled()}
    {#if drawer === SummaryDrawers.Awards && media}
      <AwardsDrawerHost
        target={{ type: media.type, slug: media.slug }}
        onClose={close}
      />
    {/if}
  {/snippet}
</RenderForFeature>

{#if drawer === SummaryDrawers.Soundtrack && media}
  <SoundtrackDrawerHost {media} {currentSeason} onClose={close} />
{/if}

{#if drawer === SummaryDrawers.History}
  <HistoryDrawerHost {...details} onClose={close} />
{/if}

{#if drawer === SummaryDrawers.Social}
  <SocialDrawerHost target={socialTarget} title={socialTitle} onClose={close} />
{/if}

{#if drawer === SummaryDrawers.Notes && media}
  <NotesDrawerHost {media} onClose={close} />
{/if}

{#if drawer === SummaryDrawers.WhereToWatch}
  <WhereToWatchDrawerHost
    {...whereToWatchTarget}
    {youtubeSpecial}
    onClose={close}
  />
{/if}

{#if drawer === SummaryDrawers.Seasons && seasons && currentSeason != null && showEntry}
  <SeasonsDrawerHost
    show={showEntry}
    {seasons}
    {currentSeason}
    onClose={close}
  />
{/if}

{#if drawer === SummaryDrawers.Episode && seasons && currentSeason != null && sourceEpisode != null && showEntry}
  <EpisodeDrawerHost
    show={showEntry}
    {seasons}
    season={currentSeason}
    episode={sourceEpisode}
    onClose={close}
  />
{/if}

{#if drawer === SummaryDrawers.Comments && !isResolvingEntryComment}
  <CommentsDrawerHost
    {...commentsProps}
    source={sourceCommentId != null
      ? {
          id: sourceCommentId,
          isReplying: false,
          showReplies: showSourceReplies,
        }
      : undefined}
    onClose={close}
  />
{/if}

{#if isSingleCommentOpen && sourceCommentId != null}
  <ReviewDrawerHost
    {...commentsProps}
    commentId={sourceCommentId}
    showReplies={showSourceReplies}
    elevated={drawer === SummaryDrawers.Episode}
    onClose={closeCommentDrawer}
  />
{/if}

{#if drawer === SummaryDrawers.Glance && details.type !== "episode"}
  <GlanceDrawerHost
    entry={details.type === "show"
      ? { type: "show", media: details.media }
      : { type: "movie", media: details.media }}
    crew={details.crew}
    {sentiment}
    {streamOn}
    onClose={close}
  />
{/if}

{#if drawer === SummaryDrawers.Ratings}
  <RatingsDrawer {...details} {seasons} onClose={close} />
{/if}

<!-- Gates wrap the drawer's block, never the drawer itself: a drawer created
     inside a gate that is just mounting skips its slide. -->
<RenderForFeature flag={FeatureFlag.Rewatching}>
  {#snippet enabled()}
    {#if drawer === SummaryDrawers.Rewatching && showEntry}
      <RewatchingDrawerHost show={showEntry} onClose={close} />
    {/if}
  {/snippet}
</RenderForFeature>

{#if loreEntry}
  <RenderForFeature flag={FeatureFlag.MovieLore}>
    {#snippet enabled()}
      <MovieLoreDrawerHost media={loreEntry} onClose={close} />
    {/snippet}
  </RenderForFeature>
{/if}

<RenderForFeature flag={FeatureFlag.SeasonRecap}>
  {#snippet enabled()}
    {#if drawer === SummaryDrawers.SeasonRecap && details.type === "show" && seasons && showEntry}
      <SeasonRecapDrawerHost show={showEntry} {seasons} onClose={close} />
    {/if}
  {/snippet}
</RenderForFeature>
