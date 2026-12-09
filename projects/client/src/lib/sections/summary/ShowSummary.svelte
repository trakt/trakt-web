<script lang="ts">
  import AwardsList from "$lib/sections/summary/components/awards/AwardsList.svelte";
  import AwardsSection from "./components/awards/AwardsSection.svelte";
  import * as m from "$lib/features/i18n/messages";

  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag.ts";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import RenderForFeature from "$lib/guards/RenderForFeature.svelte";
  import type { MediaStudio } from "$lib/requests/models/MediaStudio";
  import type { MediaVideo } from "$lib/requests/models/MediaVideo";
  import type { Season } from "$lib/requests/models/Season";
  import type { RealityCheckVariant } from "$lib/requests/models/RealityCheckVariant.ts";
  import type { SentimentAnalysis } from "$lib/requests/models/SentimentAnalysis.ts";
  import type { ShowEntry } from "$lib/requests/models/ShowEntry";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import CastList from "../lists/CastList.svelte";
  import RelatedList from "../lists/RelatedList.svelte";
  import SeasonList from "../lists/season/SeasonList.svelte";
  import VideoList from "../lists/VideoList.svelte";
  import WhereToWatchList from "../lists/where-to-watch/WhereToWatchList.svelte";
  import Comments from "./components/comments/Comments.svelte";
  import SummarySection from "./components/SummarySection.svelte";
  import Lists from "./components/lists/Lists.svelte";
  import MediaSummaryHeader from "./components/media/header/MediaSummaryHeader.svelte";
  import ShowLorePill from "./components/movie-lore/ShowLorePill.svelte";
  import SeasonRecapPill from "./components/recap/SeasonRecapPill.svelte";
  import Sentiment from "./components/sentiment/Sentiment.svelte";
  import SoundtrackList from "./components/soundtrack/SoundtrackList.svelte";
  import TriviaList from "./components/trivia/TriviaList.svelte";
  import type { CommonMediaSummaryProps } from "./models/CommonMediaSummaryProps";
  import SummaryDrawer from "./SummaryDrawer.svelte";
  import { useIsRevampedSummaryHeader } from "./components/media/header/useIsRevampedSummaryHeader.ts";

  type ShowSummaryProps = {
    media: ShowEntry;
    studios: MediaStudio[];
    seasons: Season[];
    videos: MediaVideo[];
    currentSeason: number;
    sentiment: SentimentAnalysis | Nil;
    realityCheck: RealityCheckVariant | null | undefined;
  } & CommonMediaSummaryProps;

  const {
    media,
    studios,
    intl,
    crew,
    seasons,
    streamOn,
    videos,
    currentSeason,
    sentiment,
    realityCheck,
  }: ShowSummaryProps = $props();

  /*
    The revamped headers carry trivia themselves, at desktop only. Rendering the
    section as well showed a title's trivia twice, so it stands down exactly where
    the header covers it - see useIsRevampedSummaryHeader.
  */
  const isRevampedHeader = useIsRevampedSummaryHeader();

  const relatedLink = $derived(UrlBuilder.related.show(media.slug));
  const listsLink = $derived(UrlBuilder.popularLists.show(media.slug));

  const networks = $derived(
    [
      ...new Set(
        [media.network, ...seasons.map((s) => s.network)].filter(
          (n): n is string => n != null,
        ),
      ),
    ].map((name) => ({ name })),
  );
</script>

{#snippet recapPill()}
  <RenderForFeature flag={FeatureFlag.SeasonRecap}>
    {#snippet enabled()}
      <SeasonRecapPill show={media} {seasons} />
    {/snippet}
  </RenderForFeature>
  <RenderForFeature flag={FeatureFlag.MovieLore}>
    {#snippet enabled()}
      <ShowLorePill show={media} {seasons} />
    {/snippet}
  </RenderForFeature>
{/snippet}

<SummaryDrawer
  {streamOn}
  {sentiment}
  {realityCheck}
  {studios}
  {crew}
  {media}
  {networks}
  {videos}
  {seasons}
  {currentSeason}
  type="show"
/>

<MediaSummaryHeader
  {media}
  {intl}
  {crew}
  {streamOn}
  {studios}
  {sentiment}
  {realityCheck}
  {seasons}
  type="show"
  socialContent={recapPill}
>
  {#snippet contextualContent()}
    <RenderFor audience="all" device={["desktop"]}>
      <WhereToWatchList type="show" {media} {streamOn} variant="inline" />
      <Sentiment
        {sentiment}
        {realityCheck}
        slug={media.slug}
        id={media.id}
        variant="inline"
        type="show"
      />
    </RenderFor>
  {/snippet}
</MediaSummaryHeader>

{#if $isRevampedHeader}
  <RenderForFeature flag={FeatureFlag.Awards} audience="director">
    {#snippet enabled()}
      <AwardsSection type="show" slug={media.slug} title={media.title} />
    {/snippet}
  </RenderForFeature>
{:else}
  <!-- The masthead carries where-to-watch and insights at every width. -->
  <RenderFor audience="all" device={["mobile", "tablet-sm", "tablet-lg"]}>
    <WhereToWatchList type="show" {media} {streamOn} />
    <Sentiment
      {sentiment}
      {realityCheck}
      slug={media.slug}
      id={media.id}
      type="show"
    />
  </RenderFor>
{/if}

<SummarySection card="landscape">
  <SeasonList show={media} {seasons} {currentSeason} />
</SummarySection>

<SummarySection card="person">
  <CastList
    title={m.list_title_actors()}
    cast={crew.cast}
    slug={media.slug}
    type={media.type}
    spoiler={{ type: "show", media }}
  />
</SummarySection>

{#if !$isRevampedHeader}
  <RenderForFeature flag={FeatureFlag.Awards} audience="director">
    {#snippet enabled()}
      <AwardsList type="show" slug={media.slug} />
    {/snippet}
  </RenderForFeature>
{/if}

<SummarySection>
  <Comments {media} type="show" />
</SummarySection>

<SummarySection card="landscape" hasFullViewAll>
  <VideoList slug={media.slug} {videos} type="show" />
</SummarySection>

<SoundtrackList {media} />

<SummarySection card="poster">
  <RelatedList
    title={m.list_title_related_shows()}
    slug={media.slug}
    type="show"
    drilldownLink={relatedLink}
  />
</SummarySection>

<!-- TODO: move back to designed position when we have faster queries -->
<Lists
  slug={media.slug}
  title={media.title}
  type="show"
  drilldownLink={listsLink}
/>

{#if !$isRevampedHeader}
  <TriviaList {media} />
{/if}
