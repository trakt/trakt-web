<script lang="ts">
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import * as m from "$lib/features/i18n/messages";
  import Spoiler from "$lib/features/spoilers/components/Spoiler.svelte";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import { useSeasonalTheme } from "$lib/features/theme/useSeasonalTheme";
  import RatingList from "$lib/components/summary/RatingList.svelte";
  import ArtworkPlaceholder from "$lib/components/skeleton/ArtworkPlaceholder.svelte";
  import SummaryPoster from "$lib/components/summary/SummaryPoster.svelte";
  import { fade } from "svelte/transition";
  import { useStagedArtReveal } from "./_internal/useStagedArtReveal.svelte.ts";
  import { useIsDropped } from "$lib/sections/media-actions/drop/useIsDropped";
  import { useIsRewatching } from "$lib/sections/media-actions/rewatching/useIsRewatching";
  import { SummaryDrawers } from "$lib/sections/summary/SummaryDrawers.ts";
  import { summaryDrawerNavigation } from "$lib/sections/summary/summaryDrawerNavigation.ts";
  import { useIsWatchlisted } from "$lib/stores/useIsWatchlisted";
  import { useStreamingPreferences } from "$lib/stores/useStreamingPreferences";
  import { useWatchCount } from "$lib/stores/useWatchCount";
  import { toTranslatedStatus } from "$lib/utils/formatting/string/toTranslatedStatus";
  import { onMount, untrack } from "svelte";
  import { of } from "rxjs";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import SummaryPosterTags from "../../_internal/SummaryPosterTags.svelte";
  import { getDisplayableRatings } from "$lib/components/summary/_internal/getDisplayableRatings.ts";
  import MastheadGradientBackdrop from "./_internal/MastheadGradientBackdrop.svelte";
  import SummaryHeaderStanding from "../../header-kit/SummaryHeaderStanding.svelte";
  import SummaryHeaderStatePill from "../../header-kit/SummaryHeaderStatePill.svelte";
  import SummaryHeaderSubline from "../../header-kit/SummaryHeaderSubline.svelte";
  import { toSocialSubline } from "$lib/sections/summary/components/social/toSocialSubline.ts";
  import { toRecapStanding } from "../../header-kit/toRecapStanding.ts";
  import { useIsStarted } from "../../_internal/useIsStarted";
  import { useSocialActivities } from "../../_internal/useSocialActivities";
  import { useTrivia } from "../../trivia/useTrivia";
  import { useAwards } from "../../awards/useAwards.ts";
  import { toAwardLabel } from "../../awards/_internal/toAwardLabel.ts";
  import { summaryStageContext } from "$lib/sections/summary/_internal/summaryStageContext.ts";
  import RenderForFeature from "$lib/guards/RenderForFeature.svelte";
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag";
  import { useFeatureFlag } from "$lib/features/feature-flag/useFeatureFlag";
  import RateNow from "../../rating/RateNow.svelte";
  import { useMediaMetaInfo } from "../useMediaMetaInfo";
  import MediaActions from "../v2/_internal/MediaActions.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import GlanceStrip from "./_internal/GlanceStrip.svelte";
  import SummaryHeaderByline from "./_internal/SummaryHeaderByline.svelte";
  import SummaryHeaderKicker from "./_internal/SummaryHeaderKicker.svelte";
  import SummaryHeaderUpNext from "./_internal/SummaryHeaderUpNext.svelte";
  import { useShowProgress } from "$lib/stores/useShowProgress";
  import { useAuth } from "$lib/features/auth/stores/useAuth";
  import { useUser } from "$lib/features/auth/stores/useUser";
  import { IS_DEV } from "$lib/utils/env";
  import ActionButton from "$lib/components/buttons/ActionButton.svelte";
  import InfoIcon from "$lib/components/icons/InfoIcon.svelte";
  import MediaReactionsBadge from "$lib/features/media-reactions/MediaReactionsBadge.svelte";
  import RatingBadge from "../../rating/RatingBadge.svelte";
  import { mapToMainCredit } from "../../_internal/mapToMainCredit.ts";
  import SummaryHeaderSectionHeader from "./_internal/SummaryHeaderSectionHeader.svelte";
  import SummaryHeaderSocialActivity from "./_internal/SummaryHeaderSocialActivity.svelte";
  import SummaryHeaderSocialCards from "./_internal/SummaryHeaderSocialCards.svelte";
  import SummaryHeaderTrivia from "./_internal/SummaryHeaderTrivia.svelte";
  import SummaryHeaderWatchChip from "./_internal/SummaryHeaderWatchChip.svelte";
  import BackButton from "$lib/components/buttons/BackButton.svelte";
  import SideActions from "../v2/_internal/SideActions.svelte";
  import SummarySideActions from "../../_internal/SummarySideActions.svelte";
  import { glideOnReflow } from "./_internal/glideOnReflow.ts";
  import { revealOnSettle } from "./_internal/revealOnSettle.ts";
  import SummaryRateRow from "./_internal/SummaryRateRow.svelte";
  import NavbarStateSetter from "$lib/sections/navbar/NavbarStateSetter.svelte";
  import { useIsRateable } from "../../rating/useIsRateable.ts";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import { breakpointTabletSmMax } from "$style/scss/variables/index.ts";
  import SummaryHeaderWatchOptions from "./_internal/SummaryHeaderWatchOptions.svelte";
  import { useWatchSlot } from "./_internal/useWatchSlot.ts";
  import MessageWithBold from "$lib/components/text/MessageWithBold.svelte";
  import {
    HEADER_ACTIONS_PARAM,
    toHeaderActionsVariant,
  } from "./_internal/toHeaderActionsVariant.ts";
  import {
    HEADER_STRIP_PARAM,
    toHeaderStripVariant,
  } from "./_internal/toHeaderStripVariant.ts";
  import { page } from "$app/state";
  import SummaryHeaderTitle from "../../header-kit/SummaryHeaderTitle.svelte";
  import { mapToSummaryHeaderFacts } from "./_internal/mapToSummaryHeaderFacts.ts";
  import { mapToSummaryHeaderKicker } from "./_internal/mapToSummaryHeaderKicker.ts";
  import { toHeaderProviders } from "./_internal/toHeaderProviders.ts";
  import { toSummarySentiment } from "../../header-kit/toSummarySentiment.ts";
  import { useMatch } from "../../sentiment/useMatch.ts";
  import { SOURCE_PARAM, TAB_PARAM } from "$lib/sections/summary/constants.ts";
  import { getLocale, languageTag } from "$lib/features/i18n";
  import { toHumanLongDate } from "$lib/utils/formatting/date/toHumanLongDate.ts";
  import { hasAired } from "$lib/utils/media/hasAired.ts";
  import { isMaxDate } from "$lib/utils/date/isMaxDate.ts";
  import SummaryHeaderInsights from "./_internal/SummaryHeaderInsights.svelte";
  import SummaryHeaderInsightRow from "./_internal/SummaryHeaderInsightRow.svelte";
  import SummaryHeaderProgressBlock from "./_internal/SummaryHeaderProgressBlock.svelte";
  import SummaryHeaderStripTabs from "./_internal/SummaryHeaderStripTabs.svelte";
  import { toInsightSignals } from "./_internal/toInsightSignals.ts";
  import { useProgressDrawer } from "./_internal/useProgressDrawer.ts";
  import { toMatchReasonLines } from "./_internal/toMatchReasonLines.ts";
  import type { SummaryHeaderProps } from "./SummaryHeaderProps.ts";

  /*
    Direction 1b - "Masthead".

    Same information as 1a, given a magazine-cover treatment: a backdrop band
    that dissolves into the card, the poster mounted over it, and centred
    masthead type. Below the rule the composition stops centring - the credits,
    listings and sentiment strip is left-aligned, because it reads as a ruled
    data strip rather than more centred prose.
  */
  const {
    intl,
    crew,
    streamOn,
    sentiment,
    realityCheck,
    insightsDisplay = "steps",
    seasons,
    ...target
  }: SummaryHeaderProps = $props();

  const media = $derived(target.media);
  const title = $derived(intl?.title ?? media?.title ?? "");
  const overview = $derived(intl.overview ?? media.overview);

  const kicker = $derived(mapToSummaryHeaderKicker(target));
  const status = $derived(toTranslatedStatus(media.status));
  const facts = $derived(mapToSummaryHeaderFacts(target));

  /*
    Which strip renders. The SummaryGlanceStrip preview flag is the switch -
    on for the compact pill, off for the five-column spread - and `?strip=`
    overrides it for on-the-spot comparisons (including the labeled pill).
  */
  const { isEnabled } = useFeatureFlag();
  const isGlanceStripEnabled = isEnabled(FeatureFlag.SummaryGlanceStrip);
  const stripVariant = $derived.by(() => {
    const requested = page.url.searchParams.get(HEADER_STRIP_PARAM);
    if (requested != null) return toHeaderStripVariant(requested);
    return $isGlanceStripEnabled ? "glance" : "columns";
  });

  /*
    The strip carousel builds its pages in script, so the audience and flag
    guards the columns used to wear as components become plain conditions -
    the same checks RenderFor/RenderForFeature make internally.
  */
  const { isAuthorized } = useAuth();
  const { user } = useUser();
  const isDirector = $derived(
    $isAuthorized && (($user?.isDirector ?? false) || IS_DEV),
  );
  const isAwardsEnabled = isEnabled(FeatureFlag.Awards);

  /*
    The rate row appears once there is something to answer. A phone seats it in
    the bottom navigation; a tablet, which has none, floats it. Desktop keeps
    the answers in the action row, so it renders neither.
  */
  const isPhoneViewport = useMedia(`(max-width: ${breakpointTabletSmMax})`);
  const isTabletViewport = useMedia(WellKnownMediaQuery.tabletLarge);
  const { isRateable } = $derived(useIsRateable(target));

  /* `?actions=fused` seats the stars on the action tray's own surface. */
  const { activeTheme } = useSeasonalTheme();

  const actionsVariant = $derived(
    toHeaderActionsVariant(page.url.searchParams.get(HEADER_ACTIONS_PARAM)),
  );

  /*
    Preview switch while the desktop tray's closing layout is decided:
    `?tray=hug`, `?tray=end` or `?tray=today`; without it, spread.
  */
  const TRAY_LAYOUTS = ["spread", "hug", "end", "today"] as const;
  const trayLayout = $derived(
    TRAY_LAYOUTS.find((layout) => layout === page.url.searchParams.get("tray")) ??
      "spread",
  );

  /* The pill and the tray lead with one provider; the columns show two. */
  const leadProvider = $derived(
    toHeaderProviders(streamOn, 1).at(0)?.service ?? null,
  );
  const providers = $derived(toHeaderProviders(streamOn, 2));
  const headerSentiment = $derived(toSummarySentiment(sentiment));

  /*
    The Insights column's three signals. Sentiment and reality arrive from the
    page's own queries; the match is read here, behind the same VIP gate the
    drawer uses. Nothing is fetched twice - the queries share their keys with
    the drawer and the sections further down.
  */
  const {
    match: matchScore,
    kind: matchKind,
    reasons: matchReasons,
    taste: matchTaste,
    isAvailable: isMatchAvailable,
  } = useMatch(fromRune(() => ({ type: target.type, id: media.id })));

  const isUnreleased = $derived(
    !hasAired({
      type: target.type,
      effectiveReleaseDate: media.effectiveReleaseDate,
      status: media.status,
    }),
  );

  const insights = $derived(
    toInsightSignals({
      sentiment: headerSentiment,
      reality: realityCheck,
      match: $isMatchAvailable
        ? {
          score: $matchScore,
          kind: $matchKind,
          reasons: toMatchReasonLines({
            score: $matchScore,
            kind: $matchKind,
            reasons: $matchReasons,
            taste: $matchTaste,
            rating: media.rating,
            votes: media.votes,
            locale: getLocale(),
          }),
        }
        : null,
      isUpcoming: isUnreleased,
      releaseLine: isUnreleased
        ? m.text_signal_releases({
          date: toHumanLongDate(media.effectiveReleaseDate, languageTag()),
        })
        : null,
      display: insightsDisplay,
      locale: getLocale(),
    }),
  );

  /*
    Trivia is surfaced here rather than only at the foot of the page. Two facts,
    matching the other columns' density; the chevron opens the full drawer.
    Spoiler-flagged facts are excluded - the header is not somewhere a reader
    opts in to them.
  */
  const { summary: triviaSummary, list: triviaList } = $derived(
    useTrivia({
      slug: media.slug,
      type: target.type,
      variant: "no-spoilers",
    }),
  );

  /*
    The kicker's gold item, from Trakt's awards: the headline tally Sefer's
    badge picks ("7 Oscars", "Oscar winner", a festival prize), in the
    kicker run where it reads as one more fact about the title.
  */
  const { badge: awardBadge, nominations: awardNominations } = useAwards(
    fromRune(() => ({
      type: target.type === "movie" ? ("movie" as const) : ("show" as const),
      slug: media.slug,
    })),
  );
  const awardLabel = $derived($awardBadge ? toAwardLabel($awardBadge) : null);
  const hasKickerAwards = $derived(
    $isAwardsEnabled && isDirector && awardLabel != null,
  );

  /* The columns' display limits - the pill shows totals instead. */
  const HEADER_TRIVIA_LIMIT = 2;
  const triviaFacts = $derived($triviaSummary.slice(0, HEADER_TRIVIA_LIMIT));

  /*
    The byline row under the title: who made it, when, how long - the credits
    column's essentials, folded into one line so the strip below frees a slot.
  */
  const mainCredit = $derived(mapToMainCredit(target.type, crew));
  const releaseFacts = $derived(
    ["year", "length"]
      .map((key) => facts.find((fact) => fact.key === key))
      .filter((fact) => fact != null)
      .map((fact) => ({
        text: fact.inlineValue || fact.value,
        short: fact.shortValue ?? null,
      }))
      .filter((part) => Boolean(part.text)),
  );
  const releaseParts = $derived(releaseFacts.map((part) => part.text));

  const { ratings, isLoading: isRatingsLoading } = $derived(
    useMediaMetaInfo(target),
  );

  const hasRatings = $derived(
    Object.values(getDisplayableRatings({ ratings: $ratings, entry: media })).some(
      (rating) => rating != null,
    ),
  );

  const { watchCount } = $derived(useWatchCount(target));
  const { isDropped } = $derived(useIsDropped(media));
  const { isStarted } = $derived(useIsStarted(target));
  const { isRewatching } = $derived(useIsRewatching(target));
  const { isWatchlisted } = $derived(useIsWatchlisted(target));

  const { country } = useStreamingPreferences();

  /* Why the Where to Watch chip has no logo: in theaters, elsewhere, or not out yet. */
  const watchSlotTarget$ = fromRune(() => ({
    type: target.type === "movie" ? "movie" as const : "show" as const,
    slug: media.slug,
    country: $country,
    hasLeadProvider: leadProvider != null,
    releaseDate: isMaxDate(media.effectiveReleaseDate)
      ? null
      : media.effectiveReleaseDate,
  }));
  const watchSlot = useWatchSlot(watchSlotTarget$);

  /*
    Where the viewer stands with the show. Initialized once per mount - the
    movie and show routes mount separate pages, so the type cannot flip under
    a live component. Movies get no query at all.
  */
  const showProgress = untrack(() => target.type) === "show"
    ? useShowProgress(fromRune(() => media.slug))
    : null;
  const progress$ = showProgress?.progress ?? of(undefined);

  const socialTarget = $derived({ type: target.type, slug: media.slug });
  const socialTarget$ = fromRune(() => socialTarget);
  const { entries: socialEntries } = useSocialActivities(socialTarget$);

  const HEADER_SOCIAL_LIMIT = 3;
  const headerSocialEntries = $derived(
    $socialEntries.slice(0, HEADER_SOCIAL_LIMIT),
  );

  /* Three overlapped avatars; the count beside them carries the total. */
  const GLANCE_AVATAR_LIMIT = 3;
  const glanceSocial = $derived({
    users: $socialEntries
      .slice(0, GLANCE_AVATAR_LIMIT)
      .map((entryItem) => entryItem.user),
    count: $socialEntries.length,
  });

  /* "2025 · 9 episodes" - the release facts pre-joined for the strip. */
  const glanceRelease = $derived(
    releaseParts.length > 0 ? releaseParts.join(" · ") : null,
  );

  const postCreditsCount = $derived(media.postCredits?.length ?? 0);

  /*
    Where to watch lives with the actions whenever there are actions:
    signed in (no tray otherwise) on the stock row. Desktop seats it at the
    tray's end; narrower screens, where the tray has no room, hang it under
    the tray as a labelled pill. CSS picks between the two, so the server
    render already has the right one. It keeps its place whether or not
    anything streams - the chip says so itself.
  */
  const isWatchInActions = $derived(
    $isAuthorized && actionsVariant !== "fused",
  );

  const { buildDrawerLink } = summaryDrawerNavigation();
  const ratingsLink = $derived(buildDrawerLink(SummaryDrawers.Ratings));
  const whereToWatchLink = $derived(
    buildDrawerLink(SummaryDrawers.WhereToWatch),
  );
  const sentimentLink = $derived(buildDrawerLink(SummaryDrawers.Sentiment));
  const buildInsightsTabLink = (tab: string) =>
    buildDrawerLink(SummaryDrawers.Sentiment, { [TAB_PARAM]: tab }).href;
  const socialLink = $derived(buildDrawerLink(SummaryDrawers.Social));
  const triviaLink = $derived(buildDrawerLink(SummaryDrawers.Trivia));
  const detailsLink = $derived(buildDrawerLink(SummaryDrawers.Details));
  const awardsLink = $derived(
    buildDrawerLink(SummaryDrawers.Awards, { [SOURCE_PARAM]: "header" }),
  );
  /* The gold item opens the Awards drawer. */
  const kickerAwards = $derived(
    hasKickerAwards && awardLabel
      ? {
        label: awardLabel.count == null
          ? awardLabel.text
          : `${awardLabel.count} ${awardLabel.text}`,
        href: awardsLink.href,
        noscroll: awardsLink.noscroll,
        replacestate: awardsLink.replacestate,
        ariaLabel: m.button_label_view_awards({ title }),
        isWin: $awardBadge?.kind !== "nominations",
      }
      : null,
  );
  const recapLink = $derived(buildDrawerLink(SummaryDrawers.SeasonRecap));
  const seasonsLink = $derived(buildDrawerLink(SummaryDrawers.Seasons));
  const progressDrawer = useProgressDrawer(
    () => ({ showId: media.id, slug: media.slug, seasons: seasons ?? [] }),
    isEnabled(FeatureFlag.SeasonRecap),
  );
  const progressDrilldown = $derived(
    $progressDrawer === "recap"
      ? { ...recapLink, label: m.button_label_view_recap({ title }) }
      : { ...seasonsLink, label: m.button_label_view_progress_seasons({ title }) },
  );

  const justWatchRank = $derived(
    streamOn?.services?.streamingRank?.current ?? null,
  );

  /*
    The sublines - one 22px line under every column header, so the five columns
    share a rhythm. Pills mark state (the standing, the verdict); text marks
    counts (friends and plays, facts, the JustWatch rank), so the row keeps
    exactly two colour anchors.
  */
  const recapStanding = $derived(
    $progress$ ? toRecapStanding($progress$) : null,
  );

  const socialSubline = $derived(toSocialSubline($socialEntries));

  const triviaFactsCount = $derived(
    $triviaList.length === 1
      ? m.text_trivia_facts_count_one({ count: 1 })
      : m.text_trivia_facts_count({ count: $triviaList.length }),
  );

  /*
    One curtain over the poster and the band, lifted in order. See
    useStagedArtReveal for why they wait for each other rather than racing.
  */
  /*
    The staggered arrival (design 48a). One state change drives the whole
    cascade - `style/animations/index.css` owns the waves, their spacing and
    how far each one travels; this only says when to start.

    Fired on mount rather than off the art staging below: an image that never
    loads must not be able to leave the header invisible. The two run
    independently - this brings the text and the chrome in, that one settles
    the poster and the artwork in their own order.

    Under a summary page stage it also waits for the stage: the page is laid
    out hidden until its requests are done, and the cascade plays once it is
    shown rather than behind the placeholder.
  */
  const stage = summaryStageContext.find();
  const isStageRevealed = $derived(stage?.isRevealed ?? true);
  let isMounted = $state(false);
  const revealStage = $derived<"loading" | "revealed">(
    isMounted && isStageRevealed ? "revealed" : "loading",
  );

  onMount(() => {
    const frame = requestAnimationFrame(() => (isMounted = true));
    return () => cancelAnimationFrame(frame);
  });

  const reveal = useStagedArtReveal({
    sources: () => [media.poster.url.medium, media.cover.url.medium],
    // Main's navbar keeps its row in place, so there is nothing to wait out.
    isHeld: () => false,
  });
</script>

{#snippet tags()}
  <SummaryPosterTags
    {postCreditsCount}
    watchCount={$watchCount}
    isDropped={$isDropped}
    isStarted={$isStarted}
    isRewatching={$isRewatching}
    isWatchlisted={$isWatchlisted}
  />
{/snippet}

{#snippet artwork()}
  <!--
    Held until the poster has been up for a beat. The band is the larger
    surface, so letting it land first makes the poster look late to its own
    header - the order is what sells it, not the fade.
  -->
  {#if reveal.isArtRevealed}
    <div class="masthead-artwork" in:fade={{ duration: 520 }}>
      <CrossOriginImage src={media.cover.url.medium} alt="" />
    </div>
  {/if}
{/snippet}

<article class="trakt-masthead-summary-header" data-reveal={revealStage}>
  <div class="masthead-backdrop" data-reveal-wave="1">
    <!--
      The PosterGradientBackdrop preview trades the artwork for a gradient in
      the poster's own colours. Titles the API has no colours for keep the
      artwork, so the band is never empty.
    -->
    <RenderForFeature flag={FeatureFlag.PosterGradientBackdrop} audience="director">
      {#snippet enabled()}
        {#if media.colors}
          <MastheadGradientBackdrop colors={media.colors} />
        {:else}
          {@render artwork()}
        {/if}
      {/snippet}
      {@render artwork()}
    </RenderForFeature>
    <!--
      Stands in the band's place until the artwork is allowed in, painted from
      the title's own colours - so the image resolves into something already
      of the right hue instead of replacing a grey slab. Dissolves on the same
      curve as the artwork, or it would end on the hard edge that curve exists
      to avoid.
    -->
    {#if !reveal.isArtRevealed}
      <div
        class="masthead-backdrop-placeholder"
        out:fade={{ duration: 400 }}
        aria-hidden="true"
      >
        <ArtworkPlaceholder colors={media.colors} />
      </div>
    {/if}

    <!--
      The overlay resolves to the card background so the band dissolves into the
      content rather than ending on a hard edge.
    -->
    <div class="backdrop-veil" aria-hidden="true"></div>
  </div>

  <div class="masthead-content">
    <!--
      Phones and tablets have no top bar of their own: back and share ride
      the band above the poster, the way the live page carries them.
    -->
    <div class="masthead-topbar">
      <SummarySideActions>
        <BackButton />
      </SummarySideActions>
      <SummarySideActions>
        <SideActions {title} type={target.type} {media} />
      </SummarySideActions>
    </div>

    <div class="masthead-poster" data-reveal-wave="1">
      <SummaryPoster
        src={media.poster.url.medium}
        alt={title}
        colors={media.colors}
        isRevealed={reveal.isPosterRevealed}
        {tags}
      />
    </div>

    <div class="masthead-kicker" data-reveal-wave="3">
      <SummaryHeaderKicker
        {kicker}
        {status}
        awards={kickerAwards}
        variant="inline"
        isStatusQuietBelowDesktop={media.status === "released"}
      />
    </div>

    <!--
      The title is the biggest touch target on the page, so it earns the most
      wanted destination: the details drawer, where the full description now
      lives. Same target as the credits chevron and the glance release token.
    -->
    <div class="masthead-title-link" data-reveal-wave="2">
      <Link
        href={detailsLink.href}
        color="inherit"
        label={m.button_label_details({ title })}
      >
        <SummaryHeaderTitle {title} compact />
      </Link>
    </div>

    <!--
      The credits column's essentials, promoted to the masthead proper: the
      main credit, the year, the length, dot-separated on one line, then how
      many people on Trakt are watching right now. The info mark at the row's
      end opens the details drawer, where everything the old column said (and
      more) still lives.
    -->
    {#if mainCredit || releaseParts.length > 0}
      <div
        class="masthead-byline"
        data-reveal-wave="3"
      >
        {#if mainCredit}
          <SummaryHeaderByline
            type={target.type}
            {crew}
            isRoleDroppedOnPhone
            more={{
              href: detailsLink.href,
              label: m.button_label_details({ title }),
            }}
          />
        {/if}

        {#each releaseFacts as part, index (part.text)}
          {#if index > 0 || mainCredit}
            <span class="byline-dot" aria-hidden="true">•</span>
          {/if}
          {#if part.short}
            <span class="byline-fact is-full">{part.text}</span>
            <span class="byline-fact is-short">{part.short}</span>
          {:else}
            <span class="byline-fact">{part.text}</span>
          {/if}
        {/each}

        <div class="byline-details">
          <ActionButton
            href={detailsLink.href}
            noscroll={detailsLink.noscroll}
            replacestate={detailsLink.replacestate}
            label={m.button_label_details({ title })}
            style="ghost"
            size="small"
          >
            <InfoIcon />
          </ActionButton>
        </div>
      </div>
    {/if}

    <!--
      The scores follow the credits: the kicker stays on the title it labels,
      so the read is kicker, title, credits, scores, overview. Logos over
      dot-and-label, matching the anchored direction.
    -->
    <div
      class="masthead-scores"
      data-reveal-wave="3"
      data-empty={!hasRatings && !$isRatingsLoading ? "" : undefined}
    >
      <RatingList
        ratings={$ratings}
        entry={media}
        drilldown={ratingsLink}
        isLoading={$isRatingsLoading}
      />
    </div>
    <!--
      Two lines, then an ellipsis - the full text is one tap away in the
      details drawer (title, chevron or glance token). The old inline "+ more"
      expanded the card downward and pushed the actions off the fold.
    -->
    <div class="masthead-deck" data-reveal-wave="3">
      <Spoiler {media} type={target.type}>
        <!-- The clamp promises more; clicking the text delivers it. -->
        <Link
          href={detailsLink.href}
          color="inherit"
          label={m.button_label_details({ title })}
        >
          <p class="deck-text" dir="auto">{overview}</p>
        </Link>
      </Spoiler>
    </div>

    <!--
      Actions sit directly under the deck, above the scores: they are the reason
      most people are on this page, and below the scores and the strip they fell
      under the fold.
    -->
    <RenderFor audience="authenticated">
      <!--
        One row rather than the live page's stack: the bar with a mark either
        side of it. Stacking put the rate row on its own line, which only
        appeared for rateable titles and shifted everything under it when it
        did; side by side, an absent mark costs the row nothing.
      -->
      <div
        class="masthead-actions"
        data-reveal-wave="4"
        data-seasonal={$activeTheme !== null}
      >
        {#if actionsVariant === "fused"}
          <!--
            One tray: the stars share the action bar's dark surface, a hairline
            bar between them. The bar inside is still the stock component - only
            its shadow is suppressed, since a shadow inside a same-colour tray
            reads as a smudge.
          -->
          <div class="fused-tray">
            <RateNow type={target.type} {media} />
            <span class="fused-divider" aria-hidden="true"></span>
            <MediaActions {media} {title} />
          </div>
        {:else}
          <!--
            One row around the main action. Your answers sit on the left - how
            you felt, what you scored it, whether you love it - the bar in the
            middle with mark as watched dead centre, and where to watch closes
            the row. The score is locked until the title has been watched; the
            heart leaves the rating bubble, since favouriting is its own answer.
          -->
          <div class="action-row-fit">
            <div class="action-row" data-tray={trayLayout}>
              <div class="action-flank is-start">
                <MediaReactionsBadge
                  type={target.type}
                  slug={media.slug}
                  id={media.id}
                />
                <span
                  class="action-row-divider is-after-reactions"
                  aria-hidden="true"
                ></span>
                <RatingBadge
                  target={{ type: target.type, media }}
                  favorite
                  look="chip"
                />
                <span class="action-row-divider is-before-bar" aria-hidden="true"
                ></span>
              </div>

              <MediaActions {media} {title}>
                {#snippet trailing()}
                  {#if isWatchInActions}
                    <span
                      class="bar-provider"
                      data-text-answer={!leadProvider || undefined}
                    >
                      <span class="bar-provider-divider" aria-hidden="true"
                      ></span>
                      <SummaryHeaderWatchChip
                        service={leadProvider}
                        state={$watchSlot}
                        country={$country}
                        link={whereToWatchLink}
                      />
                    </span>
                  {/if}
                {/snippet}
              </MediaActions>

              {#if isWatchInActions}
                <div class="action-flank is-end">
                  <span
                    class="action-row-divider is-before-watch"
                    aria-hidden="true"
                  ></span>

                  <span class="tray-watch">
                    <SummaryHeaderWatchChip
                      service={leadProvider}
                      state={$watchSlot}
                      country={$country}
                      link={whereToWatchLink}
                    />
                  </span>
                </div>
              {/if}
            </div>
          </div>
        {/if}
      </div>

      {#if $isRateable && actionsVariant !== "fused"}
        {#if $isPhoneViewport}
          <NavbarStateSetter>
            {#snippet contextualActions()}
              <SummaryRateRow {target} placement="navbar" />
            {/snippet}
          </NavbarStateSetter>
        {:else if $isTabletViewport}
          <SummaryRateRow {target} placement="floating" />
        {/if}
      {/if}
    </RenderFor>


    {#if stripVariant === "columns"}
    {#snippet watchColumn()}
      <div class="strip-column strip-column-borrowed">
        <div class="column-head">
          <SummaryHeaderSectionHeader
            title={m.list_title_where_to_watch()}
            drilldown={{
              ...whereToWatchLink,
              label: m.button_label_view_all_where_to_watch(),
            }}
          />
          {#if justWatchRank}
            <SummaryHeaderSubline>
              <span class="watch-rank">
                <MessageWithBold
                  message={m.text_just_watch_chart_rank({ rank: justWatchRank })}
                />
              </span>
            </SummaryHeaderSubline>
          {:else}
            <SummaryHeaderSubline lead={m.text_just_watch()} />
          {/if}
        </div>
        <SummaryHeaderWatchOptions {providers} country={$country} />
      </div>
    {/snippet}

    <!--
      The viewer's own standing. Not marked borrowed: no other section on the
      page says where YOU are. The chevron opens the recap drawer.
    -->
    {#snippet recapColumn()}
      {#if $progress$}
        <div class="strip-column">
          <div class="column-head">
            <SummaryHeaderSectionHeader
              title={m.header_recap()}
              drilldown={progressDrilldown}
            />
            {#if recapStanding}
              <SummaryHeaderSubline>
                <SummaryHeaderStanding standing={recapStanding} />
              </SummaryHeaderSubline>
            {/if}
          </div>
          <SummaryHeaderUpNext progress={$progress$} show={media} />
        </div>
      {/if}
    {/snippet}

    <!--
      Social and trivia carry strip-only titles: the page's full section
      headings ("Social Activity") ran past a column in several languages.
      The short keys tell translators the room they have.
    -->
    {#snippet socialColumn()}
      <div class="strip-column strip-column-borrowed strip-column-social">
        <div class="column-head">
          <SummaryHeaderSectionHeader
            title={m.header_strip_social()}
            drilldown={{
              ...socialLink,
              label: m.button_label_view_all_social_activity(),
            }}
          />
          <SummaryHeaderSubline
            lead={socialSubline.lead}
            rest={socialSubline.rest}
          />
        </div>
        <SummaryHeaderSocialActivity
          entries={$socialEntries}
          target={socialTarget}
          limit={HEADER_SOCIAL_LIMIT}
        />
      </div>
    {/snippet}

    {#snippet sentimentColumn()}
      {#if insights}
        <div class="strip-column strip-column-borrowed strip-column-insights">
          <div class="column-head">
            <SummaryHeaderSectionHeader
              title={m.header_insights()}
              drilldown={{
                ...sentimentLink,
                label: m.button_label_view_sentiment_analysis(),
              }}
            />
            {#if insights.verdict}
              <SummaryHeaderSubline>
                <SummaryHeaderStatePill
                  label={insights.verdict.label}
                  tone={insights.verdict.verdict}
                />
              </SummaryHeaderSubline>
            {:else}
              <SummaryHeaderSubline
                lead={insights.meta?.lead}
                rest={insights.meta?.rest}
              />
            {/if}
          </div>
          <SummaryHeaderInsights {insights} buildTabLink={buildInsightsTabLink} />
        </div>
      {/if}
    {/snippet}

    {#snippet triviaColumn()}
      <div class="strip-column strip-column-borrowed strip-column-stretch">
        <div class="column-head">
          <SummaryHeaderSectionHeader
            title={m.header_strip_trivia()}
            drilldown={{
              ...triviaLink,
              label: m.button_label_view_trivia(),
            }}
          />
          <SummaryHeaderSubline lead={triviaFactsCount} />
        </div>
        <SummaryHeaderTrivia facts={triviaFacts} />
      </div>
    {/snippet}

    {@const hasRecap = Boolean(
      $isAuthorized && $progress$ && $progress$.total > 0,
    )}
    <!--
      Five sections at most - progress, social, watch, sentiment, trivia -
      which is exactly one row now that credits moved under the title and
      awards onto the poster. No more paging: the strip IS the page.
      Insights, trivia, progress, social: the two prose columns lead and
      set the row's height, progress follows, and social closes it - three
      short rows whose text ends highest, which left a hole anywhere but the
      edge. Where to watch follows progress when it is a column at all; on
      desktop it rides in the action tray instead.
    -->
    {@const stripColumns = [
      ...(insights ? [{ key: "sentiment", column: sentimentColumn }] : []),
      ...(triviaFacts.length > 0
        ? [{ key: "trivia", column: triviaColumn }]
        : []),
      ...(hasRecap ? [{ key: "recap", column: recapColumn }] : []),
      ...(isWatchInActions ? [] : [{ key: "watch", column: watchColumn }]),
      ...($isAuthorized && headerSocialEntries.length > 0
        ? [{ key: "social", column: socialColumn }]
        : []),
    ]}

    <!--
      Tablet and phone share the sections, not the arrangement: the tablet
      lays them out as columns (a row of three for a movie, a 2x2 grid for a
      show), the phone as Insights tiles over Progress / Social / Trivia tabs.
    -->
    {#snippet progressColumnTablet()}
      {#if $progress$}
        <div class="strip-column">
          <div class="column-head">
            <SummaryHeaderSectionHeader
              title={m.header_recap()}
              drilldown={progressDrilldown}
            />
          </div>
          <SummaryHeaderProgressBlock
            progress={$progress$}
            show={media}
          />
        </div>
      {/if}
    {/snippet}

    {@const hasSocial = $isAuthorized && headerSocialEntries.length > 0}
    {@const tabletColumns = [
      ...(insights ? [sentimentColumn] : []),
      ...(hasRecap ? [progressColumnTablet] : []),
      ...(hasSocial ? [socialColumn] : []),
      ...(triviaFacts.length > 0 ? [triviaColumn] : []),
    ]}
    {@const phoneTabs = [
      ...(hasRecap
        ? [{ value: "progress", label: m.header_recap(), link: progressDrilldown }]
        : []),
      ...(hasSocial
        ? [{
          value: "social",
          label: m.header_strip_social(),
          link: {
            ...socialLink,
            label: m.button_label_view_all_social_activity(),
          },
        }]
        : []),
      ...(triviaFacts.length > 0
        ? [{
          value: "trivia",
          label: m.header_strip_trivia(),
          link: { ...triviaLink, label: m.button_label_view_trivia() },
        }]
        : []),
    ]}

    {#snippet phonePanel(tab: string)}
      <div class="strip-column strip-panel">
        {#if tab === "progress" && $progress$}
          <SummaryHeaderProgressBlock
            progress={$progress$}
            show={media}
          />
        {:else if tab === "social"}
          <SummaryHeaderSocialCards
            entries={$socialEntries}
            target={socialTarget}
            limit={HEADER_SOCIAL_LIMIT}
            more={{
              ...socialLink,
              label: m.button_label_view_all_social_activity(),
            }}
          />
        {:else if tab === "trivia"}
          <SummaryHeaderTrivia facts={triviaFacts} />
        {/if}
      </div>
    {/snippet}

    {#if stripColumns.length > 0}
    <div class="masthead-strip">
      <RenderFor audience="all" device={["desktop"]}>
        <div
          class="strip-page is-desktop"
          data-columns={isWatchInActions ? 4 : 5}
          style="--strip-count: {Math.max(1, stripColumns.length)}"
          data-strip="pending"
          data-waiting={!isStageRevealed ? "" : undefined}
          {@attach revealOnSettle}
          {@attach glideOnReflow}
        >
          {#each stripColumns as entry (entry.key)}
            {@render entry.column()}
          {/each}
        </div>
      </RenderFor>

      <RenderFor audience="all" device={["tablet-lg"]}>
        <div
          class="strip-tablet"
          data-strip="pending"
          data-waiting={!isStageRevealed ? "" : undefined}
          {@attach revealOnSettle}
          data-layout={target.type === "show" ? "grid" : "row"}
          style="--strip-count: {Math.max(1, tabletColumns.length)}"
        >
          {#if !isWatchInActions}
            <div class="strip-tablet-watch">{@render watchColumn()}</div>
          {/if}
          {#each tabletColumns as column, index (index)}
            {@render column()}
          {/each}
        </div>
      </RenderFor>

      <RenderFor audience="all" device={["mobile", "tablet-sm"]}>
        <div class="strip-phone">
          {#if !isWatchInActions}
            {@render watchColumn()}
          {/if}

          {#if insights && insights.ringSignals.length > 0}
            <SummaryHeaderInsightRow
              signals={insights.ringSignals}
              reason={insights.facts.at(0) ?? null}
              isUpcoming={isUnreleased}
              buildTabLink={buildInsightsTabLink}
            />
          {:else if insights}
            {@render sentimentColumn()}
          {/if}

          {#if phoneTabs.length > 0}
            <SummaryHeaderStripTabs
              tabs={phoneTabs}
              initial={target.type === "show" ? "progress" : "social"}
              panel={phonePanel}
            />
          {/if}
        </div>
      </RenderFor>
    </div>
    {/if}
    {:else}
    <!--
      The strip, folded to one line. Everything the five columns said is still
      referenced - release, listings, follows, sentiment, awards, reactions,
      trivia - but as tokens, because a full column of each right at the top of
      the page outweighed the page. The pill opens the at-a-glance drawer, where
      the sections appear at their old density and drill into their full views.
    -->
    <div class="masthead-glance" data-reveal-wave="5">
      <GlanceStrip
        links={{
          details: detailsLink.href,
          whereToWatch: whereToWatchLink.href,
          social: socialLink.href,
          sentiment: sentimentLink.href,
          awards: awardsLink.href,
          trivia: triviaLink.href,
        }}
        {title}
        labeled={stripVariant === "labeled"}
        release={glanceRelease}
        provider={leadProvider}
        country={$country}
        social={glanceSocial}
        sentiment={headerSentiment}
        awardsCount={$awardNominations.length}
        triviaCount={$triviaList.length}
      />
    </div>
    {/if}

  </div>
</article>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;
  @use "../../header-kit/backdropDissolve" as dissolve;

  .trakt-masthead-summary-header {
    position: relative;

    /*
      The masthead's geometry, derived rather than hardcoded.

      The poster's height and the band's overlap must stay equal - that is what
      lands the poster's base exactly on the band's bottom edge, so the artwork
      finishes dissolving there instead of stopping mid-poster. Deriving both from
      the poster width keeps that true when the poster is resized; the previous
      hardcoded 264px silently broke the moment the poster changed size.

      Knobs:
      - `--masthead-poster-width`  how big the poster is (2:3, so height is 1.5x).
      - `--masthead-rhythm`  the ONE vertical spacing value in this header. It is
        the gap above the card and the space between every block in the centred
        stack (poster, kicker, title, deck). Driving both from one place is the
        point: as separate values they read as unrelated gaps, and any of them
        drifting breaks the even frame Sefer is after.
      - `--masthead-poster-overhang`  how far the poster stands ABOVE the band.
        The band used to be taller than the poster, showing a strip of artwork
        over it; it is now shorter by this much, so the poster breaks the top
        edge and the artwork reads as something it is standing in front of
        rather than a panel it sits inside. The card's top margin carries the
        same value, so the poster keeps its distance from the navbar.
        Everything in the centred stack rides with the poster.
      - `--backdrop-focus`  which slice of the 16:9 backdrop is framed.
      - `--backdrop-fade-start` / `--backdrop-fade-end`  where the artwork begins
        and finishes dissolving. Push `end` higher to keep more artwork, but leave
        headroom before 100% - that gap is what guarantees no visible cut.
      - `--backdrop-fade-spread` / `--backdrop-fade-depth`  the shape of the
        dissolve. Narrowing `spread` deepens the V; widening it flattens it back
        towards a straight line. Keep `spread` at or above 100% or the top corners
        start fading too (see the note on the mask).
    */
    /*
      Fluid, and the derived geometry below follows for free - which is the whole
      reason the band and overlap are computed from this rather than hardcoded. A
      fixed 220px poster on a phone left the backdrop band taller than the screen.
    */
    /*
      The dock's exit paid for this: the poster steps PAST its old 220 ceiling
      to 240 - the hero the composition deserves - and the height term keeps
      it honest on short screens (26vh at 1080 clears the new cap, so a
      1920x1080 viewer gets the full 240x360).
    */
    --masthead-poster-width: clamp(
      var(--ni-132),
      min(19vw, 26vh),
      var(--ni-240)
    );
    --masthead-poster-height: calc(var(--masthead-poster-width) * 1.5);
    /*
      gap-m, not gap-l: the fold audit. At 1920x1080 the header runs on this
      one token six times over, and 24px beats read as looseness rather than
      air. 16px keeps every block distinct while pulling ~48px of intel back
      above the fold. Pure spacing - no font, line-height (WCAG 1.4.12) or
      target size (WCAG 2.5.8: controls stay 40-48px) gives anything up.
    */
    --masthead-rhythm: var(--gap-m);
    --masthead-poster-overhang: var(--ni-32);

    --backdrop-overlap: calc(-1 * var(--masthead-poster-height));
    /*
      SHORTER than the poster, which is what makes the poster break the band's
      top edge instead of sitting inside it. The overlap below still lands the
      poster's base on the band's bottom, so the difference between the two
      heights is exactly how far the poster stands proud.
    */
    --backdrop-height: calc(
      var(--masthead-poster-height) - var(--masthead-poster-overhang)
    );


    box-sizing: border-box;
    /* Matches the measure the lists below use, so the edges line up. */
    max-width: var(--list-inner-width);
    /*
      The top gap carries the overhang as well as the rhythm: the poster now
      stands above the card, and without the extra the amount it stands by is
      taken straight out of the space under the navbar.
    */
    margin: calc(var(--masthead-rhythm) + var(--masthead-poster-overhang))
      var(--layout-distance-side) var(--masthead-rhythm);

    border-radius: var(--border-radius-l);
    background: var(--color-background);

    /*
      Deliberately NOT `overflow: hidden`. The action bar's popup menu opens
      downward out of this card, and clipping here crops it behind the card edge.
      The backdrop band clips itself to the top corners instead, so the artwork
      still respects the radius while the popup can escape.
    */
  }

  /*
    The card's stroke, as a masked 1px ring rather than a `border` - a border
    cannot carry a gradient, and `border-image` would drop the corner radius.

    The ring holds the backdrop band at the top, then fades out downward so the
    card has dissolved into the page by the time the next section starts. Tune
    where it vanishes with --header-stroke-fade.
  */
  .trakt-masthead-summary-header::before {
    @include dissolve.masthead-stroke;
  }

  .masthead-backdrop {
    position: relative;
    /* Poster height plus the reveal above it - see the geometry block above. */
    height: var(--backdrop-height);

    overflow: hidden;
    border-start-start-radius: var(--border-radius-l);
    border-start-end-radius: var(--border-radius-l);

    :global(img) {
      width: 100%;
      height: 100%;
      display: block;
      object-fit: cover;
      /*
        Which slice of a 16:9 backdrop shows in a band this short. Slightly above
        centre is where subjects usually sit; `top` gave us the empty sky above
        them, which is what made some titles look like a flat colour field.
      */
      object-position: center var(--backdrop-focus, 30%);

      /*
        The fanart sits back behind the composition rather than competing with
        it: the poster, the title and the marks are the subject, and a sharp
        still behind them reads as a second one.

        Scaled with the blur because a blur samples past the image's own
        edges - unscaled, the band frays along the top and sides. The band
        clips, so the extra never shows.
      */
      filter: blur(var(--ni-10));
      transform: scale(1.06);

      /*
        The image fades its OWN alpha out, rather than being hidden under an opaque
        gradient, and it does so along a curve rather than a straight line.

        Two separate problems being solved here:

        1. An overlay has to reach exactly --color-background before the image's
           bottom edge or the cut shows - and how much coverage that takes depends
           on how bright the artwork is, so it held up on dark backdrops and fell
           apart on light ones. A mask has no colour to match: pixels go
           transparent and the card shows through, whatever the artwork.

        2. A `to bottom` linear fade dissolves along a perfectly horizontal line.
           However soft it is, a straight edge spanning the full width still reads
           as a seam. A radial gradient anchored at top-centre fades later in the
           middle than at the sides - a broad rounded V that dips behind the poster
           - so there is no straight boundary for the eye to catch.

        The ellipse is as wide as the band and slightly deeper, which keeps the top
        corners inside the opaque stop (their normalised distance is 0.5, under
        `fade-start`) while the bottom edge sits past `fade-end` everywhere. That
        is what guarantees full artwork at the top and no reachable cut at the
        bottom.
      */
      @include dissolve.backdrop-dissolve;
    }
  }

  /* Both fill the band; the artwork comes second in the DOM, so it arrives
     over the placeholder rather than beside it. */
  .masthead-artwork,
  .masthead-backdrop-placeholder {
    position: absolute;
    inset: 0;
  }

  .masthead-backdrop-placeholder {
    @include dissolve.backdrop-dissolve;
  }

  .backdrop-veil {
    position: absolute;
    inset: 0;

    @include dissolve.backdrop-veil;
  }

  .masthead-content {
    position: relative;
    /*
      Above the card's stroke, which rides at --layer-raised. The poster now
      stands proud of the band, and a ring drawn over it put a hairline
      straight across the artwork - the poster has to be in front of both the
      fanart and the edge that frames it.
    */
    z-index: var(--layer-floating);

    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    /* The same rhythm as the frame insets, so every gap in the card matches. */
    gap: var(--masthead-rhythm);

    /*
      The CARD stays fluid; the CONTENT does not follow it forever. On big
      screens everything inside caps at 1280 and centres, so lines, strips and
      rows keep a readable measure however wide the window - and the gap this
      opens beside the content is where differently sized cards go next.
    */
    width: 100%;
    max-width: var(--ni-1280);
    margin-inline: auto;
    box-sizing: border-box;

    /*
      The side padding sets the centred measure, so it has to scale rather than sit
      at the 120px it was drawn with - at 1024px that alone ate a quarter of the
      window and squeezed the strip below into unreadable columns.
    */
    --masthead-side-padding: clamp(var(--gap-m), 8vw, var(--ni-120));
    padding: 0 var(--masthead-side-padding) var(--ni-28);

    /* Below desktop the page gutter alone frames the column. */
    @include for-tablet-lg-and-below {
      --masthead-side-padding: 0px;
    }
    /*
      Matches the poster height, so the poster's base lands exactly where the
      band ends and the dissolve completes. Change this and the band height
      together.
    */
    margin-top: var(--backdrop-overlap);

    /*
      One step larger than the anchored direction, on a tighter measure. Fluid for
      the same reason the anchored title is - the length bucket picks WHICH size,
      the viewport decides how big it renders.
    */
    --title-size-large: clamp(var(--ni-32), 5.2vw, var(--ni-66));
    --title-size-medium: clamp(var(--ni-28), 4.4vw, var(--ni-56));
    --title-size-small: clamp(var(--ni-24), 3.8vw, var(--ni-48));
    --title-measure: 20ch;

    /*
      The `gap` above already spaces every block equally - poster, kicker, title,
      deck - but they did not LOOK equal, and that is a type problem rather than a
      spacing one.

      A line box is taller than the glyphs inside it. At 66px the title carries
      roughly 16px of empty space above its capitals and 13px below its baseline,
      all inside its own box, so its neighbours read as further away than the 10px
      kicker's do. Trimming the text box to the cap and alphabetic edges makes the
      box hug the glyphs, so the single `gap` value becomes the space you actually
      see - no per-element compensation to keep in sync.

      Progressive: browsers without text-box-trim keep today's leading-based
      spacing, which is merely uneven rather than broken.
    */
    @supports (text-box-trim: trim-both) {
      :global(.trakt-summary-header-title),
      .masthead-deck {
        text-box-trim: trim-both;
        text-box-edge: cap alphabetic;
      }

      /*
        The deck's two-line clamp clips at its box, so it sheds only the
        leading: trimmed to cap and baseline, the clip cut the descenders off
        its last line and would cut accents off capitals on its first.
      */
      .masthead-deck {
        text-box-edge: text;
      }
    }

    @include for-tablet-sm-and-below {
      padding-bottom: var(--ni-28);
    }
  }

  /*
    Phone and tablet hero: no card. The blurred backdrop sits straight on the
    page from its top edge, wall to wall, and fades out on a plain linear
    mask; the poster (not 2:3 - the art is 292x418 and 440x631) stands inside
    it. The band grows with the poster, so the dissolve keeps its place
    under the title. No scores row for a title that has none yet. Desktop never matches
    any of this.
  */
  .trakt-masthead-summary-header {
    @include for-tablet-lg-and-below {
      --masthead-hero-top: var(--ni-48);
      --backdrop-overlap: calc(
        var(--masthead-hero-top) - var(--backdrop-height)
      );

      margin-top: 0;
      border-radius: 0;
      background: transparent;

      &::before {
        display: none;
      }
    }

    @include for-tablet-sm-and-below {
      --masthead-poster-width: var(--ni-292);
      --masthead-poster-height: 418px;
      --masthead-poster-ratio: 292 / 418;
      --backdrop-height: 608px;
    }

    @include for-tablet-lg {
      --masthead-poster-width: var(--ni-440);
      --masthead-poster-height: 631px;
      --masthead-poster-ratio: 440 / 631;
      --backdrop-height: 804px;
    }
  }

  .masthead-backdrop {
    @include for-tablet-lg-and-below {
      /*
        Up under the page's top offset (and the status bar, in an installed
        app) so no strip of bare page shows above it. It grows by what it
        climbs, so its foot - and everything hung from it - stays put.
      */
      margin-block-start: calc(-1 * var(--content-offset-top, 0px));
      margin-inline: calc(-1 * var(--layout-distance-side));
      height: calc(var(--backdrop-height) + var(--content-offset-top, 0px));
      border-radius: 0;

      /*
        Desktop's rounded dissolve, on the band itself: masked inside the
        scaled image it never reached zero at the band's edge, which left a
        straight cut. The pieces inside drop their own masks.
      */
      @include dissolve.backdrop-dissolve;

      .backdrop-veil,
      .masthead-backdrop-placeholder,
      :global(img) {
        mask-image: none;
        -webkit-mask-image: none;
      }

      /* A small band shows the blur's dark rim at 1.06; this clips it. */
      :global(img) {
        transform: scale(1.15);
      }
    }
  }

  .masthead-scores[data-empty] {
    @include for-tablet-lg-and-below {
      display: none;
    }
  }

  .masthead-poster {
    --summary-poster-width: var(--masthead-poster-width);
    --summary-poster-radius: var(--border-radius-m);

    @include for-tablet-lg-and-below {
      --summary-poster-radius: var(--ni-12);
      --summary-poster-shadow: 0 var(--ni-24) calc(var(--ni-48) + var(--ni-2))
        color-mix(in srgb, var(--color-shadow) 55%, transparent);

      /* The poster sits inside the band now, not proud of it. */
      &::before {
        display: none;
      }

      /*
        The status pill leaves the poster's bottom edge for the flow beneath
        it: the poster art carries its own title, so nothing may sit on it.
      */
      :global(.trakt-summary-poster-container) {
        --poster-aspect-ratio: var(--masthead-poster-ratio);

        gap: var(--ni-12);
      }

      :global(.trakt-summary-poster-tags) {
        position: static;
        transform: none;
      }
    }

    position: relative;

    /*
      The cast shadow, on top of the tight one SummaryPoster already carries.
      Two shadows because the poster is not lying on the artwork - its base
      rests on the band while its top stands --masthead-poster-overhang clear
      of it, so the light under it is not even: the shared shadow does the
      contact at the foot, and this does the throw.

      It reaches furthest past the poster at the TOP, which is the end held
      highest off the surface, and tightens to nothing at the bottom where the
      two meet. The gradient thins as it falls for the same reason - a cast
      shadow weakens with the distance it travels.

      A box-shadow could not do this: one is the same weight the whole way
      round, and stacking several cannot make the spread grow along an edge.
    */
    &::before {
      content: "";

      position: absolute;
      inset: calc(-1.4 * var(--masthead-poster-overhang)) var(--ni-10)
        var(--ni-4);
      z-index: -1;

      border-radius: var(--border-radius-l);
      background: linear-gradient(
        180deg,
        color-mix(in srgb, var(--color-shadow) 60%, transparent) 0%,
        color-mix(in srgb, var(--color-shadow) 34%, transparent) 45%,
        color-mix(in srgb, var(--color-shadow) 12%, transparent) 78%,
        transparent 100%
      );
      filter: blur(var(--ni-16));

      pointer-events: none;
    }
  }

  /*
    Hovering anywhere over the scores draws one selection around the whole
    row - the reactions pill's manner. Padding and negative margin trade so
    the surface appears without the row moving. Items keep their own links;
    the chevron keeps the drawer.
  */
  .masthead-scores {
    /* One step up from body text: logos and scores both size off this. */
    --font-size-text: var(--ni-16);

    padding: var(--ni-8) var(--ni-12);
    /*
      The inline negatives trade against the padding so the row keeps its
      place; the top margin keeps it snug to the kicker line above.

      No wash here: the drilldown button inside carries its own hover, and a
      surface around it meant one hover lit two boxes. The button's box is
      also the click target, so the highlight and the way in are one thing.
    */
    margin: calc(var(--gap-xs) - var(--masthead-rhythm) - var(--ni-8))
      calc(-1 * var(--ni-12))
      calc(-1 * var(--ni-8));

    @include for-tablet-sm-and-below {
      --font-size-text: var(--ni-14);
    }
  }

  .masthead-topbar {
    display: none;

    @include for-tablet-lg-and-below {
      position: absolute;
      inset-inline: 0;
      inset-block-start: calc(-1 * var(--ni-44));

      display: flex;
      align-items: flex-start;
      justify-content: space-between;
    }
  }

  .masthead-title-link {
    :global(a) {
      text-decoration: none;
      color: inherit;
    }
  }

  .masthead-byline {
    /*
      Positive air on top of the column's beat, not a pull-up. The title is
      trimmed to its baseline (text-box-trim), so its descenders hang BELOW
      its box - a "Trying" or "Fargo" reaches ~0.2em into whatever follows,
      and the old negative margin put the byline right where they land.
    */
    margin-top: var(--gap-xs);

    display: flex;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
    gap: var(--gap-xs);

    color: var(--color-text-quiet);
    font-size: var(--ni-14);

    /* The credit takes the row's size too; on its own it is 16px. */
    --byline-size: 1em;

    /* Bare spans take the global sheet's size; these follow the row's. */
    .byline-dot,
    .byline-fact {
      font-size: inherit;
    }

    .byline-dot {
      color: var(--color-text-quiet);
      opacity: 0.6;
    }

    .byline-fact {
      white-space: nowrap;
    }

    .byline-fact.is-short {
      display: none;
    }

    /*
      Phone: the credits row reads as a caption under the title, tucked up
      under the title's baseline (the info mark's 40px target no longer pads
      the row out).
    */
    @include for-tablet-sm-and-below {
      margin-top: calc(var(--ni-4) - var(--masthead-rhythm));

      .byline-details {
        margin-block: calc(-1 * var(--ni-8));
      }

      .byline-fact.is-full {
        display: none;
      }

      .byline-fact.is-short {
        display: inline;
      }
    }

    /*
      The small ActionButton pads itself out to its 40px target; pulling the
      visual back in keeps the mark on the row's text rhythm without giving
      up the target size.
    */
    .byline-details {
      display: inline-flex;
      align-items: center;

      :global(svg) {
        /*
          The small ActionButton scales its whole self by 0.8, so the icon
          overshoots: 28 inside renders ~22 on screen. (26 was tried first -
          the token does not exist and the rule silently kept the old size.)
        */
        width: var(--ni-28);
        height: var(--ni-28);
      }
    }
  }

  .masthead-deck :global(a) {
    text-decoration: none;
    color: inherit;
  }

  .deck-text {
    margin: 0;

    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    overflow: hidden;

    @include for-tablet-lg {
      -webkit-line-clamp: 3;
      line-clamp: 3;
    }
  }

  .masthead-deck {
    max-width: 58ch;

    /* Larger than 1a's synopsis - it carries the centred composition. */
    font-size: var(--ni-20);
    line-height: 1.55;
    color: var(--color-text-soft);
    text-wrap: pretty;

    @include for-tablet-lg-and-below {
      font-size: calc(var(--ni-14) + var(--ni-1));
      line-height: calc(22 / 15);
      color: var(--shade-300);
    }
  }

  /*
    Only there to give the kicker a box for the cascade to animate - it has no
    look of its own. It cannot be `display: contents`: an element with no box
    cannot take a transform, so the wave would skip it.
  */
  .masthead-kicker {
    display: flex;
    justify-content: center;
  }

  .masthead-glance {
    width: 100%;

    /*
      No pull-up: the score row sits centred between the action tray above and
      this pill below when both gaps keep the column's full rhythm. The old
      snug margin made the lower gap visibly shorter than the upper one.
    */

    display: flex;
    justify-content: center;
  }

  .masthead-strip {
    width: 100%;
    padding-top: var(--ni-20);

    /* Phone: the Insights strip sits 16px under the bar - the column's gap. */
    @include for-tablet-sm-and-below {
      padding-top: 0;
    }

    /* The composition centres; the data does not. */
    text-align: start;
  }

  /*
    The one row: every section is a fixed fifth-width column, and the row
    CENTRES whatever it holds. Anonymous movie pages run three columns, a
    signed-in show all five; the centring keeps every mix balanced instead
    of hugging the start with a dead zone.
  */
  .strip-page {
    display: flex;
    justify-content: center;
    gap: var(--ni-32);

    /*
      Weighted, not fixed: columns share the row by growth weight, so the
      section mix can vary - and it will, a lot - without any one combination
      going lopsided. Ordinary columns cap near a fifth; trivia carries 1.4x
      the weight and caps at a quarter, because its prose goes tall and
      upright in a fifth and that unbalances the whole band.
    */
    /* Desktop fits the row of five; tablet pages set their own count. */
    --strip-page-columns: 5;

    > .strip-column {
      flex: 1 1 0;
      min-width: 0;
      max-width: calc(
        (100% - (var(--strip-page-columns) - 1) * var(--ni-32)) /
          var(--strip-page-columns)
      );
    }

    > .strip-column-stretch {
      flex-grow: 1.4;
      max-width: calc(
        (100% - (var(--strip-page-columns) - 2) * var(--ni-32)) /
          (var(--strip-page-columns) - 1)
      );

      /*
        Alone in its row, the quarter-cap left one tight column adrift in an
        empty viewport, three words a line. With the row to itself it takes
        a real prose measure instead - still centred, finally readable.
      */
      &:only-child {
        max-width: min(72ch, 100%);
      }
    }

    /*
      With where to watch in the action tray the row holds four at most, so
      the four share it evenly: every column gains about 30%, trivia stops
      needing extra weight to stay readable, and long translated titles fit.
    */
    &[data-columns="4"] {
      --strip-page-columns: 4;

      > .strip-column-stretch {
        flex-grow: 1;
      }
    }
  }

  /*
    Desktop: locked, equal columns - every column the same width whatever it
    holds, so a late count or a long line never moves its neighbours. Each is
    at most 262px with 40px between; the row centres in the header and breaks
    out of the content's side padding when four columns need the room. A
    missing column drops out and the rest share the row equally.
  */
  .strip-page.is-desktop {
    --strip-column-width: calc(var(--ni-260) + var(--ni-2));
    --strip-row-width: calc(
      var(--strip-count) * var(--strip-column-width) + (var(--strip-count) - 1) *
        var(--ni-40)
    );

    display: grid;
    grid-template-columns: repeat(var(--strip-count), minmax(0, 1fr));
    column-gap: var(--ni-40);

    margin-inline: max(
      calc(-1 * var(--masthead-side-padding)),
      calc((100% - var(--strip-row-width)) / 2)
    );

    > * {
      min-width: 0;
      max-width: none;
    }
  }

  /*
    The strip's columns land at different times. The row holds them back
    until they settle (revealOnSettle), then they rise in one after another
    with the header's own entrance - a 16px rise on the spring, the same as
    the title and the kicker - instead of the row sliding sideways as each
    late column re-centred it. Reduced motion keeps the fade alone.
  */
  [data-strip] > * {
    transition:
      opacity var(--transition-spring-duration) ease-out,
      translate var(--transition-spring-duration) var(--transition-spring-ease);
    transition-delay: calc(var(--strip-order, 0) * 70ms);
  }

  [data-strip="pending"] > * {
    opacity: 0;
    translate: 0 var(--ni-16);

    @media (prefers-reduced-motion: reduce) {
      translate: none;
    }
  }

  [data-strip] > :nth-child(2) {
    --strip-order: 1;
  }

  [data-strip] > :nth-child(3) {
    --strip-order: 2;
  }

  [data-strip] > :nth-child(4) {
    --strip-order: 3;
  }

  [data-strip] > :nth-child(5) {
    --strip-order: 4;
  }

  /* Phone: Insights tiles, then the tabbed sections, one column. */
  .strip-phone {
    display: flex;
    flex-direction: column;
    gap: var(--ni-24);
  }

  /*
    Tablet: a movie is one row of three (Insights, Social, Trivia) 28px
    apart; a show is a 2x2 grid - Insights and Progress over Social and
    Trivia - 40px between columns and 36px between rows.
  */
  .strip-tablet {
    /* The column's signal rings, a step under desktop's 44. */
    --insight-ring-size: var(--ni-40);

    display: grid;
    grid-template-columns: repeat(var(--strip-count), minmax(0, 1fr));
    gap: var(--ni-28);

    &[data-layout="grid"] {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: var(--ni-36) var(--ni-40);
    }

    .strip-tablet-watch {
      grid-column: 1 / -1;
    }
  }

  /*
    Every strip column except credits also exists as a section further down the
    page, and those sections render at tablet-lg and below. Showing both is how a
    narrow window ended up with where-to-watch, sentiment and trivia twice.

    Rather than redesign those sections to work inside the strip at every width,
    the header yields: below desktop it keeps only credits - the one thing with no
    equivalent elsewhere - and the page's own sections do the rest. The two gates
    are exact complements, so nothing is shown twice and nothing goes missing.
  */

  /*
    One grid across the five: title row, the 22px meta line, then items on
    44px rows 12px apart - so titles, meta lines, avatars, logo tiles and
    first bullets land on the same horizontal lines in every column.
  */
  .strip-column {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--ni-16);

    min-width: 0;

    --summary-header-row-height: var(--ni-44);
    --summary-header-row-gap: var(--ni-12);
    --summary-header-tile: var(--ni-44);
    --sentiment-bullet-gap: var(--summary-header-row-gap);
  }

  /* "#12 on JustWatch": the rank leads in white, the rest stays quiet. */
  .watch-rank {
    font-size: var(--font-size-text-small);
    color: var(--color-text-quiet);
    white-space: nowrap;

    :global(b) {
      font-weight: 600;
      color: var(--color-text-primary);
    }
  }

  /*
    Header and subline are one block, set tighter than the column's rhythm:
    the subline qualifies its header, so the two read as a unit and the body
    hangs off them at the full 14px.
  */
  /* Social's head spans its column, so its row can reach the far edge. */
  .strip-column-social > .column-head {
    align-self: stretch;
  }

  .column-head {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    /* 4px, by eye: 8 still read as a gap rather than a line break. */
    gap: var(--ni-4);

    min-width: 0;
    max-width: 100%;
  }

  /* Phone: the bar runs gutter to gutter, so its column has to as well. */
  .masthead-actions {
    @include for-tablet-sm-and-below {
      width: 100%;
    }
  }

  .masthead-actions {
    /*
      Stacked and centred, with no rule above it.

      A row with `space-between` was right when this closed the card; sitting
      mid-composition, edge-spread clusters and a horizontal rule both cut across
      the centred masthead. Stacking also keeps the action bar on the centre line
      regardless of whether the rate row above it is present.
    */
    display: flex;
    flex-direction: column;
    align-items: center;

    margin-top: var(--gap-xxs);

    /* The seasonal mascot's room, taken above the tray rather than by the bar
       inside it - see the action row below. */
    &[data-seasonal="true"] {
      margin-top: calc(var(--gap-xxs) + var(--ni-10));
    }

    .fused-tray {
      display: flex;
      align-items: center;
      gap: var(--gap-s);

      /* The stock bar's own surface, stretched around both halves. */
      background-color: var(--color-actions-bar-background);
      /* Fully round, like every pill, tag and toggle: the pill token stops
         at 24px, which leaves a 56px tray with flat ends. */
      border-radius: var(--border-radius-pill);
      padding-inline-start: var(--ni-20);

      /* Inside a same-colour tray the bar's lift reads as a smudge. */
      --summary-actions-bar-shadow: none;
      --summary-actions-bar-seasonal-headroom: 0;
    }

    .fused-divider {
      width: var(--ni-1);
      height: var(--ni-24);
      background: var(--color-hairline);

      /* An unrateable title renders no stars - no stars, no divider. */
      &:first-child {
        display: none;
      }
    }

    /*
      The row packed tight. Equal outer columns keep mark as watched on the
      centre line, but they copy the wider side onto the narrower one, so a
      lopsided row grew a hole as wide as the difference. The row may run one
      slack past this box to stay centred; past that the pill drifts off the
      centre line rather than the tray growing a hole.
    */
    .action-row-fit {
      --action-row-slack: var(--ni-32);

      display: flex;
      justify-content: center;
      width: min-content;
      max-width: 100%;

      @include for-tablet-lg-and-below {
        display: contents;
      }
    }

    .action-row {
      /* Half the row gap: the separators sat in more air than the marks. */
      --action-row-gap: calc(var(--gap-m) / 2);
      /*
        How far the bar runs past mark as watched: bookmark, trailer and menu,
        each a 40px action button behind the bar's own gap. The bar lends that
        run to the column after it, so its own column is the pill and its
        insets - and the pill, not the bar, lands on the page's centre line.
      */
      --action-row-bar-tail: calc(3 * (var(--gap-xs) + var(--ni-40)));

      /*
        Equal outer columns, each at least its own content: the middle one is
        dead centre whenever the row has the room, and as near as it can get
        when it does not.
      */
      display: grid;
      grid-template-columns:
        minmax(max-content, 1fr) auto minmax(max-content, 1fr);
      align-items: center;
      column-gap: var(--action-row-gap);

      flex: none;
      width: calc(100% + var(--action-row-slack));
      max-width: max-content;

      /*
        The blur below makes the tray its own stacking context, which would
        trap the actions menu inside it and let the strip paint over it.
      */
      position: relative;
      z-index: var(--layer-raised);

      /*
        One tray across all three: the bar's own surface, stretched around the
        marks either side. They read as part of the same instrument rather
        than as two loose glyphs floating beside a box - the bar inside keeps
        its identical colour, so the seam does not show, and drops its lift,
        which inside a same-colour tray reads as a smudge.
      */
      padding-inline: var(--ni-16);
      box-sizing: border-box;

      /*
        Lifted off the backdrop: a faint wash with a lit top edge and a
        hairline, over a blur of whatever sits behind, so the tray holds
        together on any artwork without shouting. The bar inside drops its
        own surface into it.
      */
      background-color: color-mix(
        in srgb,
        var(--color-foreground) 3.5%,
        transparent
      );
      border-radius: var(--ni-28); /* half the one-row tray: round ends, corners when it wraps */
      box-shadow:
        inset 0 var(--ni-1) 0
          color-mix(in srgb, var(--color-foreground) 10%, transparent),
        inset 0 0 0 var(--ni-1)
          color-mix(in srgb, var(--color-foreground) 10%, transparent),
        0 var(--ni-12) var(--ni-32)
          color-mix(in srgb, var(--color-shadow) 35%, transparent);
      backdrop-filter: blur(var(--ni-20));

      --summary-actions-bar-shadow: none;
      --summary-actions-bar-background: transparent;
      --rating-badge-dot-ring: transparent;
      /* The bar shares the row's centre line with the marks beside it. */
      --summary-actions-bar-seasonal-headroom: 0;

      /*
        A bigger tray than the rail it was written for: this one anchors the
        whole composition rather than sitting beside a poster. The controls
        grow with it - a 40px button in a 64px tray reads as a small thing in
        a large box.

        The bar keeps the live page's width: the mark-as-watched pill grows
        into it, and on a show that pill fills to show progress. Hugging the
        controls instead collapsed it to a bare circle with nothing to fill.
      */
      --summary-actions-bar-height: var(--ni-64);
      --summary-actions-bar-padding: var(--ni-8) var(--ni-8);
      --action-button-size: var(--ni-48);

      /* The marks match the taller tray's controls - same box, same hover. */
      --rating-badge-box: var(--ni-48);
      --rating-badge-inset: 0;

      :global(.trakt-summary-actions-bar svg) {
        height: var(--ni-20);
      }

      > :global(.trakt-summary-actions-bar) {
        margin-inline-end: calc(-1 * var(--action-row-bar-tail));
      }

      /*
        Below desktop the row is one instrument: a 60px pill with mark as
        watched dead centre. The outer columns are equal, so the centre stays
        on the page's centre line whatever each side holds - bookmark (and
        trailer) one side, menu (and where to watch) the other. How you felt,
        what you scored it and the heart leave for the rate row.

        The bar steps out of the layout (display: contents) so its pieces sit
        straight in the pill's three columns.
      */
      @include for-tablet-lg-and-below {
        --action-button-size: var(--ni-44);
        --watched-width: var(--ni-120);

        display: grid;
        grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
        column-gap: var(--ni-4);

        width: max-content;
        max-width: calc(100vw - var(--ni-32));
        height: var(--ni-60);
        padding-block: 0;
        padding-inline: var(--ni-8);

        background-color: color-mix(
          in srgb,
          color-mix(
            in srgb,
            var(--color-foreground) 8%,
            var(--color-floating-background)
          )
            80%,
          transparent
        );
        border-radius: var(--border-radius-pill);
        box-shadow: inset 0 0 0 var(--ni-1)
          color-mix(in srgb, var(--color-foreground) 10%, transparent);

        .action-flank.is-start,
        .action-flank.is-end {
          display: none;
        }

        > :global(.trakt-summary-actions-bar) {
          display: contents;
          margin-inline-end: 0;
        }

        > :global(.trakt-summary-actions-bar > trakt-track-action) {
          grid-column: 2;
          grid-row: 1;
          flex-grow: 0;
        }

        > :global(.trakt-summary-actions-bar .trakt-media-actions-start) {
          grid-column: 1;
          grid-row: 1;
          display: flex;
          align-items: center;
          justify-self: start;
        }

        > :global(.trakt-summary-actions-bar .trakt-summary-actions-bar-end) {
          grid-column: 3;
          grid-row: 1;
          display: flex;
          align-items: center;
          justify-self: end;
        }

        > :global(.trakt-summary-actions-bar trakt-track-action .trakt-action-button) {
          width: var(--watched-width);
          height: var(--ni-44);
          border-radius: var(--border-radius-pill);
          box-sizing: border-box;

          background-color: transparent;
          color: var(--purple-300);
          box-shadow: inset 0 0 0 calc(var(--ni-1) * 1.5) var(--purple-300);
          transition-property: background-color, box-shadow, color, transform;
        }

        /* Started counts as watched here: one solid fill, no progress bar. */
        > :global(.trakt-summary-actions-bar trakt-track-action .trakt-action-button[data-variant="primary"]),
        > :global(.trakt-summary-actions-bar trakt-track-action .trakt-action-button[data-progress]) {
          background-color: color-mix(in srgb, var(--purple-500) 55%, transparent);
          color: var(--shade-10);
          box-shadow: inset 0 0 0 calc(var(--ni-1) * 1.5)
            color-mix(in srgb, var(--purple-300) 70%, transparent);
        }

        > :global(.trakt-summary-actions-bar trakt-track-action .trakt-action-button[data-progress]::before),
        > :global(.trakt-summary-actions-bar trakt-track-action .trakt-action-button[data-progress]::after) {
          display: none;
        }

        > :global(.trakt-summary-actions-bar trakt-track-action .trakt-action-button[disabled]),
        > :global(.trakt-summary-actions-bar trakt-track-action .trakt-action-button[aria-disabled="true"]) {
          background-color: color-mix(in srgb, var(--color-foreground) 6%, transparent);
          color: color-mix(in srgb, var(--color-foreground) 35%, transparent);
          box-shadow: inset 0 0 0 var(--ni-1)
            color-mix(in srgb, var(--color-foreground) 10%, transparent);
        }
      }

      /* Tablet: bookmark and trailer sit beside watched, not at the far end. */
      @include for-tablet-lg {
        --watched-width: calc(var(--ni-120) + var(--ni-20));

        > :global(.trakt-summary-actions-bar .trakt-media-actions-start) {
          justify-self: end;
        }
      }

      /*
        Phone: the pill runs gutter to gutter. Bookmark and trailer spread
        evenly through the left third, the answer and the menu through the
        right. Watched gives up width before anything overflows.
      */
      @include for-tablet-sm-and-below {
        --watched-width: clamp(var(--ni-64), calc(100vw - 17.5rem), var(--ni-104));

        width: 100%;
        max-width: none;
        box-sizing: border-box;
        padding-inline: var(--ni-12);

        > :global(.trakt-summary-actions-bar .trakt-media-actions-start) {
          justify-self: stretch;
          justify-content: space-evenly;
        }

        > :global(.trakt-summary-actions-bar .trakt-summary-actions-bar-end) {
          justify-self: stretch;
          justify-content: space-evenly;
        }
      }
    }

    /* Where to watch, closing the pill below desktop: a divider, then the logo. */
    .bar-provider {
      --bar-logo-max-width: var(--ni-64);

      display: none;
    }

    .bar-provider-divider {
      width: var(--ni-1);
      height: var(--ni-24);
      margin-inline: var(--ni-4);
      background: color-mix(in srgb, var(--color-foreground) 12%, transparent);
    }

    @include for-tablet-lg-and-below {
      .bar-provider {
        display: flex;
        align-items: center;
      }

      /*
        Phone: no divider and no chevron. The answer is one more mark in the
        bar, ahead of the menu, so the right third mirrors the left
        (bookmark, trailer | answer, menu). A long wordmark narrows with the
        screen before the pill would.
      */
      @include for-tablet-sm-and-below {
        .bar-provider {
          order: -1;
        }

        .bar-provider-divider,
        .bar-provider :global(.trakt-summary-header-watch-chip .watch-chip-caret) {
          display: none;
        }

        .bar-provider {
          --bar-logo-max-width: clamp(
            var(--ni-36),
            calc(100vw - 19.5rem),
            var(--ni-56)
          );
        }
      }

      /*
        Wordmarks of different shapes read as one size at about 16px tall;
        a long one (peacock) gives up height before it widens the pill.
      */
      .bar-provider :global(.trakt-summary-header-watch-chip) {
        padding-inline: 0;
        gap: var(--ni-2);
      }

      /* The scores row's chevron: full colour, at the row's 14px. */
      .bar-provider :global(.trakt-summary-header-watch-chip .watch-chip-caret) {
        opacity: 1;
      }

      .bar-provider :global(.trakt-summary-header-watch-chip .watch-chip-caret svg) {
        width: auto;
        height: var(--ni-14);
      }

      .bar-provider :global(.watch-chip-mark) {
        height: var(--ni-16);
        max-width: var(--bar-logo-max-width);
      }

      .bar-provider :global(.watch-chip-mark .trakt-streaming-service-logo img) {
        max-width: var(--bar-logo-max-width);
        max-height: var(--ni-16);
        object-fit: contain;
      }

      .bar-provider :global(.watch-chip-mark .trakt-streaming-service-logo svg) {
        max-width: var(--bar-logo-max-width);
        height: var(--ni-16);
      }

      /* Nothing to stream yet: an 8px caps kicker over a 14px bold value. */
      .bar-provider :global(.trakt-summary-header-watch-chip .watch-chip-kicker) {
        font-size: var(--ni-8);
        font-weight: 800;
        color: var(--shade-400);
      }

      .bar-provider :global(.trakt-summary-header-watch-chip .watch-chip-value) {
        font-size: var(--ni-14);
        font-weight: 700;
      }
    }

    /*
      A phone's bar has room for a logo, not a sentence: with no service to
      show, the slot keeps the logo's footprint - a globe, plus the country
      count when it streams elsewhere. The words stay in the tooltip and in
      the drawer the slot opens.
    */
    @include for-tablet-sm-and-below {
      .bar-provider[data-text-answer] :global(.watch-chip-stack),
      .bar-provider[data-text-answer] :global(.watch-chip-label) {
        display: none;
      }

      .bar-provider[data-text-answer] :global(.watch-chip-compact) {
        display: inline-flex;
      }
    }

    /*
      Desktop takes the phone's order: where to watch is one more mark in the
      bar, ahead of the menu (watched | bookmark, trailer, logo, menu), with no
      divider or chevron, and the tray's own closing slot steps aside. The
      logo sits in a fixed 72px slot - every wordmark fits 64x22 and is scaled
      to fit, never cropped - so the bar's run past mark as watched is known up
      front and the pill stays on the centre line without measuring anything.
      A title with nothing to stream here shows the phone's globe and count;
      hovering it still gives the sentence.
    */
    @include for-desktop {
      /*
        With the tray's closing slot gone, its column held only the bar's
        run, narrower than the reactions side, and the hugging row (sized to
        min-content) left the two unequal - watched sat 9px off centre. At
        its natural width the row makes both outer columns equal.
      */
      .action-row-fit:has(.bar-provider) {
        width: max-content;
      }

      .action-row:has(.bar-provider) {
        --bar-provider-slot: calc(var(--ni-64) + var(--ni-4) * 2);
        /*
          The bar is a fixed 280px that mark as watched grows to fill; the
          logo moved inside it, so the bar grows by the logo's slot and its
          gap, or the pill shrinks to a circle to make room.
        */
        --summary-actions-bar-width: calc(
          var(--ni-280) + var(--gap-xs) + var(--bar-provider-slot)
        );
        --action-row-bar-tail: calc(
          3 * (var(--gap-xs) + var(--ni-40)) + var(--gap-xs) +
            var(--bar-provider-slot)
        );
      }

      /*
        The bar's groups are display: contents here, so its buttons are one
        flat row: the logo keeps its place after the trailer and the menu
        moves to the end.
      */
      .bar-provider {
        display: flex;
        align-items: center;
        justify-content: center;
        flex: none;
        inline-size: var(--bar-provider-slot);
      }

      .action-row:has(.bar-provider)
        :global(.trakt-summary-actions-bar-end .trakt-media-actions-popup-button) {
        order: 1;
      }

      /*
        Even air either side of the answer, by eye rather than by box: the
        menu's dots are a 4px column in a 40px button (18px of air) and the
        trailer's glyph nearly fills its own (about 8px), so the answer sits
        5px past its slot's centre, toward the menu.
      */
      .bar-provider > :global(.trakt-tooltip-trigger) {
        position: relative;
        inset-inline-start: calc(var(--ni-4) + var(--ni-1));
      }

      /*
        Spread: the reactions side is often wider than bookmark, trailer,
        logo and menu, and the equal outer columns left a hole after the
        menu. Watched keeps its 126px in a column of exactly that plus the
        bar's inset, so it stays dead centre, and the bar runs on to the
        tray's end with its four marks spaced evenly across it.
      */
      .action-row[data-tray="spread"]:has(.bar-provider) {
        grid-template-columns:
          minmax(max-content, 1fr)
          calc(var(--ni-120) + var(--ni-3) * 2 + var(--ni-4) * 4)
          minmax(max-content, 1fr);

        > :global(.trakt-summary-actions-bar) {
          grid-column: 2 / -1;
          grid-row: 1;
          width: auto;
          margin-inline-end: 0;
        }

        > .action-flank.is-end {
          grid-column: 3;
          grid-row: 1;
        }

        :global(trakt-track-action) {
          flex: none;
          width: calc(var(--ni-120) + var(--ni-3) * 2);
        }

        :global(.trakt-queued-indicator),
        :global(.trakt-media-actions-trailer > .trakt-tooltip-trigger),
        .bar-provider,
        :global(.trakt-media-actions-popup-button) {
          margin-inline-start: auto;
        }
      }

      /* Hug: the tray ends at the menu; watched drifts off centre. */
      .action-row[data-tray="hug"]:has(.bar-provider) {
        grid-template-columns: max-content auto max-content;
      }

      /* End: the old desktop order, where to watch closing the tray. */
      .action-row[data-tray="end"]:has(.bar-provider) {
        --action-row-bar-tail: calc(3 * (var(--gap-xs) + var(--ni-40)));
        --summary-actions-bar-width: var(--ni-280);

        .bar-provider {
          display: none;
        }

        .action-flank.is-end .tray-watch {
          display: flex;
        }

        .action-flank.is-end .action-row-divider.is-before-watch {
          display: block;
        }

        :global(.trakt-summary-actions-bar-end .trakt-media-actions-popup-button) {
          order: 0;
        }
      }

      .action-row-fit:has(.action-row[data-tray="end"]) {
        width: min-content;
      }

      .bar-provider-divider,
      .bar-provider :global(.trakt-summary-header-watch-chip .watch-chip-caret),
      .action-flank.is-end .action-row-divider.is-before-watch,
      .action-flank.is-end .tray-watch {
        display: none;
      }

      .bar-provider :global(.trakt-summary-header-watch-chip) {
        padding-inline: 0;
      }

      .bar-provider :global(.watch-chip-mark) {
        height: var(--ni-22);
        max-width: var(--ni-64);
      }

      .bar-provider :global(.watch-chip-mark .trakt-streaming-service-logo img) {
        max-width: var(--ni-64);
        max-height: var(--ni-22);
        object-fit: contain;
      }

      .bar-provider :global(.watch-chip-mark .trakt-streaming-service-logo svg) {
        max-width: var(--ni-64);
        height: var(--ni-22);
      }

      /*
        No service here: desktop has the room to say why - "IN THEATERS /
        Since Nov 6", "NOT IN SPAIN / 36 countries" - in a wider slot that is
        still fixed, so watched stays centred. A longer translation wraps
        inside the slot rather than running past it.
      */
      .action-row:has(.bar-provider[data-text-answer]) {
        --bar-provider-slot: var(--ni-144);
      }

      /* The lines align with each other; the block centres in its slot. */
      .bar-provider[data-text-answer] {
        text-align: start;
      }

      .bar-provider[data-text-answer] :global(.trakt-summary-header-watch-chip),
      .bar-provider[data-text-answer] :global(.trakt-tooltip-trigger),
      .bar-provider[data-text-answer] :global(a) {
        max-inline-size: 100%;
      }

      .bar-provider[data-text-answer] :global(.watch-chip-kicker),
      .bar-provider[data-text-answer] :global(.watch-chip-value),
      .bar-provider[data-text-answer] :global(.watch-chip-label) {
        white-space: normal;
        overflow-wrap: anywhere;
      }
    }

    /*
      A hairline between each kind of answer - how you felt, what you can do,
      what you scored it. Both are conditional (reactions behind a flag, the
      score behind having watched it), so each divider hides when it would
      end up on the outside of the row rather than between two things.
    */
    .action-row-divider {
      width: var(--ni-1);
      height: var(--ni-24);
      flex: none;

      background: var(--color-hairline);
    }

    .action-flank.is-start > .action-row-divider:first-child,
    .action-row-divider + .action-row-divider {
      display: none;
    }

    /*
      The two sides of the pill. Each keeps its outer mark at the tray's end -
      how you felt at the start, where to watch at the close - and hands any
      room left over to the gap between its groups, split either side of the
      hairline there so it still sits midway between its neighbours.
    */
    .action-flank {
      display: flex;
      align-items: center;
      gap: var(--action-row-gap);
    }

    .action-flank.is-start {
      justify-content: flex-end;

      .action-row-divider.is-after-reactions {
        @include for-desktop {
          margin-inline: auto;
        }
      }
    }

    .action-flank.is-end {
      justify-content: flex-end;
      padding-inline-start: var(--action-row-bar-tail);

      .action-row-divider.is-before-watch {
        margin-inline: auto;
      }
    }

    /* Where to watch closes the tray on desktop; below it, the pill. */
    .tray-watch {
      display: flex;
    }
  }


</style>
