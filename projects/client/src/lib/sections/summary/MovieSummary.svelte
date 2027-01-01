<script lang="ts">
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag.ts";
  import RenderForFeature from "$lib/guards/RenderForFeature.svelte";
  import AwardsList from "$lib/sections/summary/components/awards/AwardsList.svelte";
  import * as m from "$lib/features/i18n/messages";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import AddressBarShareCode from "$lib/features/share-link/AddressBarShareCode.svelte";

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
  import MediaSummary from "./components/media/MediaSummary.svelte";
  import MediaSummaryV2 from "./components/media/v2/MediaSummary.svelte";
  import LorePill from "./components/lore/LorePill.svelte";
  import MovieLorePill from "./components/movie-lore/MovieLorePill.svelte";
  import Sentiment from "./components/sentiment/Sentiment.svelte";
  import SoundtrackList from "./components/soundtrack/SoundtrackList.svelte";
  import TriviaList from "./components/trivia/TriviaList.svelte";
  import type { CommonMediaSummaryProps } from "./models/CommonMediaSummaryProps";
  import SummaryDrawer from "./SummaryDrawer.svelte";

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

  const relatedLink = $derived(UrlBuilder.related.movie(media.slug));
  const listsLink = $derived(UrlBuilder.popularLists.movie(media.slug));
</script>

{#snippet movieLorePill()}
  <MovieLorePill {media} />
{/snippet}

{#snippet lorePill()}
  <RenderForFeature flag={FeatureFlag.MovieLore}>
    {#snippet enabled()}
      <RenderForFeature flag={FeatureFlag.LoreStory} audience="director">
        {#snippet enabled()}
          <LorePill {media} {realityCheck} fallback={movieLorePill} />
        {/snippet}
        {@render movieLorePill()}
      </RenderForFeature>
    {/snippet}
  </RenderForFeature>
{/snippet}

<RenderFor audience="authenticated">
  <AddressBarShareCode />
</RenderFor>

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

<RenderFor audience="all" device={["mobile", "tablet-sm"]}>
  <MediaSummaryV2
    {media}
    {crew}
    {intl}
    type="movie"
    socialContent={lorePill}
  />
</RenderFor>

<RenderFor audience="all" device={["tablet-lg", "desktop"]}>
  <MediaSummary
    {media}
    {intl}
    {streamOn}
    {crew}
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
  </MediaSummary>
</RenderFor>

<RenderFor audience="all" device={["mobile", "tablet-sm", "tablet-lg"]}>
  <WhereToWatchList type="movie" {media} {streamOn} {youtubeSpecial} />
  <Sentiment
    {sentiment}
    {realityCheck}
    slug={media.slug}
    id={media.id}
    type="movie" />
</RenderFor>

<CastList
  cast={crew.cast}
  {crew}
  slug={media.slug}
  type={media.type}
/>

<RenderForFeature flag={FeatureFlag.Awards} audience="director">
  {#snippet enabled()}
    <AwardsList type="movie" slug={media.slug} />
  {/snippet}
</RenderForFeature>

<Comments {media} type="movie" />

<VideoList slug={media.slug} {videos} type="movie" />

<SoundtrackList {media} />

<RelatedList
  title={m.list_title_related_movies()}
  slug={media.slug}
  type="movie"
  drilldownLink={relatedLink}
/>

<!-- TODO: move back to designed position when we have faster queries -->
<Lists
  slug={media.slug}
  title={media.title}
  type="movie"
  drilldownLink={listsLink}
/>

<TriviaList {media} />
