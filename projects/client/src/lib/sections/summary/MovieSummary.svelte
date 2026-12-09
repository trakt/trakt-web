<script lang="ts">
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag.ts";
  import RenderForFeature from "$lib/guards/RenderForFeature.svelte";
  import AwardsList from "$lib/sections/summary/components/awards/AwardsList.svelte";
  import AwardsSection from "./components/awards/AwardsSection.svelte";
  import * as m from "$lib/features/i18n/messages";
  import RenderFor from "$lib/guards/RenderFor.svelte";

  import type { MediaStudio } from "$lib/requests/models/MediaStudio";
  import type { MediaVideo } from "$lib/requests/models/MediaVideo";
  import type { MovieEntry } from "$lib/requests/models/MovieEntry";
  import type { RealityCheckVariant } from "$lib/requests/models/RealityCheckVariant.ts";
  import type { SentimentAnalysis } from "$lib/requests/models/SentimentAnalysis.ts";
  import type { YouTubeSpecial } from "$lib/requests/models/YouTubeSpecial.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import CastList from "../lists/CastList.svelte";
  import RelatedList from "../lists/RelatedList.svelte";
  import VideoList from "../lists/VideoList.svelte";
  import WhereToWatchList from "../lists/where-to-watch/WhereToWatchList.svelte";
  import Comments from "./components/comments/Comments.svelte";
  import Lists from "./components/lists/Lists.svelte";
  import MediaSummaryHeader from "./components/media/header/MediaSummaryHeader.svelte";
  import MovieLorePill from "./components/movie-lore/MovieLorePill.svelte";
  import Sentiment from "./components/sentiment/Sentiment.svelte";
  import SoundtrackList from "./components/soundtrack/SoundtrackList.svelte";
  import TriviaList from "./components/trivia/TriviaList.svelte";
  import type { CommonMediaSummaryProps } from "./models/CommonMediaSummaryProps";
  import SummaryDrawer from "./SummaryDrawer.svelte";
  import SummarySection from "./components/SummarySection.svelte";
  import { useIsRevampedSummaryHeader } from "./components/media/header/useIsRevampedSummaryHeader.ts";

  const {
    media,
    studios,
    intl,
    crew,
    streamOn,
    videos,
    sentiment,
    realityCheck,
    youtubeSpecial,
  }: {
    media: MovieEntry;
    studios: MediaStudio[];
    videos: MediaVideo[];
    sentiment: SentimentAnalysis | Nil;
    realityCheck: RealityCheckVariant | null | undefined;
    youtubeSpecial: YouTubeSpecial | Nil;
  } & CommonMediaSummaryProps = $props();

  /*
    The revamped headers carry trivia themselves, at desktop only. Rendering the
    section as well showed a title's trivia twice, so it stands down exactly where
    the header covers it - see useIsRevampedSummaryHeader.
  */
  const isRevampedHeader = useIsRevampedSummaryHeader();

  const relatedLink = $derived(UrlBuilder.related.movie(media.slug));
  const listsLink = $derived(UrlBuilder.popularLists.movie(media.slug));
</script>

{#snippet lorePill()}
  <RenderForFeature flag={FeatureFlag.MovieLore}>
    {#snippet enabled()}
      <MovieLorePill {media} />
    {/snippet}
  </RenderForFeature>
{/snippet}

<SummaryDrawer
  {sentiment}
  {realityCheck}
  {studios}
  {crew}
  {media}
  {videos}
  {youtubeSpecial}
  type="movie"
/>

<MediaSummaryHeader
  {media}
  {intl}
  {streamOn}
  {crew}
  {studios}
  {sentiment}
  {realityCheck}
  type="movie"
  socialContent={lorePill}
>
  {#snippet contextualContent()}
    <RenderFor audience="all" device={["desktop"]}>
      <WhereToWatchList
        type="movie"
        {media}
        {streamOn}
        {youtubeSpecial}
        variant="inline"
      />
      <Sentiment
        {sentiment}
        {realityCheck}
        slug={media.slug}
        id={media.id}
        variant="inline"
        type="movie"
      />
    </RenderFor>
  {/snippet}
</MediaSummaryHeader>

{#if $isRevampedHeader}
  <RenderForFeature flag={FeatureFlag.Awards} audience="director">
    {#snippet enabled()}
      <AwardsSection type="movie" slug={media.slug} title={media.title} />
    {/snippet}
  </RenderForFeature>
{:else}
  <!-- The masthead carries where-to-watch and insights at every width. -->
  <RenderFor audience="all" device={["mobile", "tablet-sm", "tablet-lg"]}>
    <WhereToWatchList type="movie" {media} {streamOn} {youtubeSpecial} />
    <Sentiment
      {sentiment}
      {realityCheck}
      slug={media.slug}
      id={media.id}
      type="movie"
    />
  </RenderFor>
{/if}

<SummarySection card="person">
  <CastList
    title={m.list_title_actors()}
    cast={crew.cast}
    slug={media.slug}
    type={media.type}
  />
</SummarySection>

{#if !$isRevampedHeader}
  <RenderForFeature flag={FeatureFlag.Awards} audience="director">
    {#snippet enabled()}
      <AwardsList type="movie" slug={media.slug} />
    {/snippet}
  </RenderForFeature>
{/if}

<SummarySection>
  <Comments {media} type="movie" />
</SummarySection>

<SummarySection card="landscape" hasFullViewAll>
  <VideoList slug={media.slug} {videos} type="movie" />
</SummarySection>

<SoundtrackList {media} />

<SummarySection card="poster">
  <RelatedList
    title={m.list_title_related_movies()}
    slug={media.slug}
    type="movie"
    drilldownLink={relatedLink}
  />
</SummarySection>

<!-- TODO: move back to designed position when we have faster queries -->
<Lists
  slug={media.slug}
  title={media.title}
  type="movie"
  drilldownLink={listsLink}
/>

{#if !$isRevampedHeader}
  <TriviaList {media} />
{/if}
