<script lang="ts">
  import RatingList from "$lib/components/summary/RatingList.svelte";
  import SummaryPoster from "$lib/components/summary/SummaryPoster.svelte";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import NavbarStateSetter from "$lib/sections/navbar/NavbarStateSetter.svelte";
  import { useWatchCount } from "$lib/stores/useWatchCount";
  import { SummaryDrawers } from "$lib/sections/summary/SummaryDrawers.ts";
  import { summaryDrawerNavigation } from "$lib/sections/summary/summaryDrawerNavigation.ts";
  import EpisodeTitle from "../../_internal/EpisodeTitle.svelte";
  import SocialActivitiesButton from "../../_internal/SocialActivitiesButton.svelte";
  import SpoilerSection from "../../_internal/SpoilerSection.svelte";
  import Summary from "../../_internal/Summary.svelte";
  import SummaryPosterTags from "../../_internal/SummaryPosterTags.svelte";
  import SummaryRateNow from "../../_internal/SummaryRateNow.svelte";
  import SummaryTitle from "../../_internal/SummaryTitle.svelte";
  import { useMediaMetaInfo } from "../../media/useMediaMetaInfo";
  import { useIsRateable } from "../../rating/_internal/useIsRateable";
  import type { EpisodeSummaryProps } from "./../../EpisodeSummaryProps";
  import EpisodeActions from "./EpisodeActions.svelte";
  import EpisodeShareButton from "./_internal/EpisodeShareButton.svelte";

  const {
    episode,
    show,
    showIntl,
    episodeIntl,
    crew,
    posterSrc,
  }: Omit<EpisodeSummaryProps, "seasons" | "streamon"> & { posterSrc: string } =
    $props();
  const type = "episode" as const;

  const title = $derived(episodeIntl.title ?? episode.title);
  const overview = $derived(episodeIntl.overview ?? episode.overview);
  const showTitle = $derived(showIntl.title ?? show.title);
  const { watchCount } = $derived(useWatchCount({ show, episode, type }));
  const postCreditsCount = $derived(episode.postCredits?.length ?? 0);
  const socialTarget = $derived({
    type,
    slug: show.slug,
    season: episode.season,
    episode: episode.number,
  });

  const { ratings, isLoading } = $derived(
    useMediaMetaInfo({ type, episode, media: show }),
  );

  const { buildDrawerLink } = summaryDrawerNavigation();
  const ratingsDrawerLink = $derived(buildDrawerLink(SummaryDrawers.Ratings));

  const { isRateable } = $derived(
    useIsRateable({ type, media: episode, show }),
  );
</script>

{#snippet tags()}
  <SummaryPosterTags {postCreditsCount} watchCount={$watchCount} />
{/snippet}

{#if $isRateable}
  <NavbarStateSetter>
    {#snippet contextualActions()}
      <SummaryRateNow {type} media={episode} {show} {title} slug={show.slug} />
    {/snippet}
  </NavbarStateSetter>
{/if}

<Summary>
  {#snippet poster()}
    <SummaryPoster
      src={posterSrc}
      alt={title}
      {tags}
      variant="landscape"
      isPriority
    />
  {/snippet}

  {#snippet sideActions()}
    <EpisodeShareButton {title} />
  {/snippet}

  {#snippet meta()}
    <EpisodeTitle {episode} {show} {showIntl} />
    <SummaryTitle {title} {type} {crew} media={show} {episode} />
    <RatingList
      ratings={$ratings}
      entry={episode}
      drilldown={ratingsDrawerLink}
      isLoading={$isLoading}
    />

    <RenderFor audience="authenticated">
      <EpisodeActions {episode} {show} {title} {showTitle} />
      <SocialActivitiesButton target={socialTarget} {title} />
    </RenderFor>
  {/snippet}

  <SpoilerSection media={episode} {show} {type}>
    <p class="secondary">{overview}</p>
  </SpoilerSection>
</Summary>
