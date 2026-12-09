<script lang="ts">
  import { goto } from "$app/navigation";
  import { shortcut } from "@svelte-put/shortcut";
  import { isTopmostDrawer } from "$lib/components/drawer/isTopmostDrawer.ts";
  import Link from "$lib/components/link/Link.svelte";
  import MessageWithLink from "$lib/components/link/MessageWithLink.svelte";
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import RatingList from "$lib/components/summary/RatingList.svelte";
  import ClampedText from "$lib/components/text/ClampedText.svelte";
  import { getLocale, languageTag } from "$lib/features/i18n";
  import * as m from "$lib/features/i18n/messages.ts";
  import { useSpoilerFreeEpisodeTitle } from "$lib/features/spoilers/useSpoilerFreeEpisodeTitle.ts";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import { summaryDrawerNavigation } from "$lib/sections/summary/summaryDrawerNavigation.ts";
  import { mapToMainCredit } from "$lib/sections/summary/components/_internal/mapToMainCredit";
  import SocialActivitiesButton from "$lib/sections/summary/components/_internal/SocialActivitiesButton.svelte";
  import SpoilerSection from "$lib/sections/summary/components/_internal/SpoilerSection.svelte";
  import EpisodeActions from "$lib/sections/summary/components/episode/v2/EpisodeActions.svelte";
  import SummaryHeaderStatePill from "$lib/sections/summary/components/header-kit/SummaryHeaderStatePill.svelte";
  import RatingBadge from "$lib/sections/summary/components/rating/RatingBadge.svelte";
  import { toHumanDate } from "$lib/utils/formatting/date/toHumanDate";
  import { toHumanDuration } from "$lib/utils/formatting/date/toHumanDuration";
  import { toTranslatedGenre } from "$lib/utils/formatting/string/toTranslatedGenre";
  import { createArrowNavTriggers } from "$lib/utils/events/createArrowNavTriggers.ts";
  import { fromRune } from "$lib/utils/store/fromRune.svelte.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import { of } from "rxjs";
  import { fade } from "svelte/transition";
  import EpisodeDetailsStill from "./EpisodeDetailsStill.svelte";
  import type { EpisodeDetailsHeaderProps } from "./EpisodeDetailsHeaderProps.ts";
  import { toAirsInLabel } from "./toAirsInLabel.ts";
  import { toEpisodeNeighbours } from "./toEpisodeNeighbours.ts";
  import { useEpisodeRating } from "./useEpisodeRating.ts";

  const {
    slug,
    show,
    seasons,
    hasEpisodeNavigation = true,
    season,
    episode,
    entry,
    crew,
    isCrewLoading,
    socialTarget,
    socialTitle,
    onRatingsOpen,
    onSocialOpen,
    onHistoryOpen,
  }: EpisodeDetailsHeaderProps = $props();

  let headerElement = $state<HTMLElement>();

  // The ratings query only needs the slug/season/episode numbers, so it can
  // resolve independently of the episode summary entry.
  const params$ = fromRune(() => ({
    slug,
    season,
    episode,
  }));

  const { ratings, isLoading: isRatingLoading } = useEpisodeRating(params$);

  const spoilerFreeTitle = $derived(
    entry && show
      ? useSpoilerFreeEpisodeTitle({ episode: entry, show })
      : of(""),
  );

  const { buildEpisodeDrawerLink } = summaryDrawerNavigation();

  const { previous: previousTarget, next: nextTarget } = $derived(
    toEpisodeNeighbours({ season, episode, seasons: seasons ?? [] }),
  );

  const previousEpisodeLink = $derived(
    hasEpisodeNavigation && previousTarget
      ? buildEpisodeDrawerLink(previousTarget)
      : undefined,
  );

  const nextEpisodeLink = $derived(
    hasEpisodeNavigation && nextTarget
      ? buildEpisodeDrawerLink(nextTarget)
      : undefined,
  );

  const genre = $derived(show?.genres.at(0));

  const subtitle = $derived(
    entry
      ? [
          toHumanDate(new Date(), entry.airDate, getLocale()),
          toHumanDuration({ minutes: entry.runtime }, languageTag()),
          show?.certification,
          genre ? toTranslatedGenre(genre) : undefined,
        ]
          .filter(Boolean)
          .join(" · ")
      : undefined,
  );

  const airsIn = $derived(
    entry
      ? toAirsInLabel({ now: new Date(), airDate: entry.airDate })
      : undefined,
  );

  const mainCredit = $derived(mapToMainCredit("episode", crew));
  const creditSeparator = ", ";

  const fadeIn = { duration: 150 } as const;

  const navigateToEpisode = (url: string) => {
    goto(url, { replaceState: true, noScroll: true, keepFocus: true });
  };

  const arrowNavigationTriggers = $derived(
    createArrowNavTriggers({
      prevUrl: previousEpisodeLink?.href,
      nextUrl: nextEpisodeLink?.href,
      modifier: false,
      // Only steer episode navigation while this drawer is on top; a stacked
      // ratings/social/history drawer keeps the arrow keys for itself.
      canNavigate: () =>
        headerElement != null && isTopmostDrawer(headerElement),
      goto: navigateToEpisode,
    }),
  );

  // Swiping the still mirrors the arrows: right -> previous, left -> next.
  const swipeToEpisode = (direction: "left" | "right") => {
    const link = direction === "right" ? previousEpisodeLink : nextEpisodeLink;
    if (!link) {
      return;
    }

    navigateToEpisode(link.href);
  };
</script>

<svelte:window
  use:shortcut={{
    trigger: arrowNavigationTriggers,
  }}
/>

<div class="trakt-episode-details-header" bind:this={headerElement}>
  <EpisodeDetailsStill
    {show}
    {entry}
    {episode}
    {hasEpisodeNavigation}
    previousLink={previousEpisodeLink}
    nextLink={nextEpisodeLink}
    onSwipe={swipeToEpisode}
    {onHistoryOpen}
  />

  <div class="header-facts">
    <div class="header-scores">
      {#if entry}
        <div class="header-ratings" in:fade={fadeIn}>
          <RatingList
            ratings={$ratings}
            {entry}
            isLoading={$isRatingLoading}
            onDrilldown={onRatingsOpen}
          />
        </div>
      {:else}
        <div class="header-ratings-skeleton">
          <Skeleton width="var(--ni-56)" height="var(--ni-20)" />
          <Skeleton width="var(--ni-64)" height="var(--ni-20)" />
        </div>
      {/if}

      {#if airsIn}
        <div in:fade={fadeIn}>
          <SummaryHeaderStatePill label={airsIn} tone="upcoming" />
        </div>
      {/if}
    </div>

    <div class="header-fact-line">
      {#if subtitle != null}
        <p class="secondary capitalize" in:fade={fadeIn}>{subtitle}</p>
      {:else}
        <Skeleton width="var(--ni-220)" height="var(--ni-14)" />
      {/if}
    </div>

    <!-- Always reserved: not every episode has a director, so the line keeps
         its height whether it holds a credit, a skeleton, or nothing. -->
    <div class="header-fact-line">
      {#if isCrewLoading}
        <Skeleton width="var(--ni-148)" height="var(--ni-14)" />
      {:else if mainCredit}
        <p class="secondary header-main-credit" in:fade={fadeIn}>
          <MessageWithLink
            message={mainCredit.text}
            href={UrlBuilder.people(mainCredit.key, mainCredit.positions)}
            target="_self"
          />{#if mainCredit.others?.[0]}{creditSeparator}<Link
              href={UrlBuilder.people(
                mainCredit.others[0].key,
                mainCredit.positions,
              )}
              target="_self">{mainCredit.others[0].name}</Link
            >{/if}
        </p>
      {/if}
    </div>

    <div class="header-overview">
      {#if entry && show}
        {#if entry.overview}
          <div in:fade={fadeIn}>
            <SpoilerSection media={entry} {show} type="episode">
              <ClampedText
                label={m.button_label_expand_media_overview({
                  title: show.title,
                })}
                lineCount={3}
              >
                {entry.overview}
              </ClampedText>
            </SpoilerSection>
          </div>
        {/if}
      {:else}
        <div class="header-overview-skeleton">
          <div class="overview-skeleton-line">
            <Skeleton height="var(--ni-14)" />
          </div>
          <div class="overview-skeleton-line">
            <Skeleton height="var(--ni-14)" />
          </div>
          <div class="overview-skeleton-line">
            <Skeleton width="60%" height="var(--ni-14)" />
          </div>
        </div>
      {/if}
    </div>
  </div>

  <RenderFor audience="authenticated">
    <div class="header-actions">
      {#if entry && show}
        <div class="header-actions-bar" in:fade={fadeIn}>
          <EpisodeActions
            episode={entry}
            {show}
            title={$spoilerFreeTitle}
            showTitle={show.title}
            {onHistoryOpen}
          />
        </div>
      {:else}
        <div class="header-actions-skeleton">
          <Skeleton
            width="var(--episode-tray-width)"
            height="var(--ni-56)"
            radius="var(--border-radius-pill)"
          />
        </div>
      {/if}

      <!-- The social query resolves independently of the episode summary, so
           this row renders immediately (skeleton and all) to reserve its
           height. The rate control only mounts once the episode is rateable. -->
      <div class="header-social">
        <SocialActivitiesButton
          target={socialTarget}
          title={socialTitle}
          onclick={onSocialOpen}
          surface="hover"
        />

        <!-- One mark, not a row of stars: an empty star until rated, then the
             score and a star. The stars open above it. -->
        {#if entry && show}
          <RatingBadge
            target={{ type: "episode", media: entry, show }}
          />
        {/if}
      </div>
    </div>
  </RenderFor>
</div>

<style lang="scss">
  .trakt-episode-details-header {
    display: flex;
    flex-direction: column;
    gap: var(--gap-m);
  }

  /* Scores, air date, credit and overview as one centred block under the
     still, on the same axis as the tray and the social row beneath. */
  .header-facts {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--ni-6);

    padding-inline: var(--ni-4);
    text-align: center;
  }

  .header-scores {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: var(--gap-m);

    min-height: var(--ni-28);
  }

  .header-ratings {
    min-width: 0;
  }

  .header-ratings-skeleton {
    display: flex;
    align-items: center;
    gap: var(--gap-m);
  }

  /* Each line keeps a fixed height so swapping skeleton <-> text, or having no
     credit at all, never shifts the layout below. */
  .header-fact-line {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: var(--ni-16);
  }

  .header-main-credit {
    :global(.trakt-link) {
      text-decoration-thickness: var(--ni-1);
    }
  }

  .header-overview {
    width: 100%;
    margin-top: var(--ni-4);

    // Reserve two lines so the skeleton and a short overview stand the same
    // height and the actions below never jump.
    min-height: calc(2 * var(--font-size-text) * 1.5);

    :global(.trakt-collapsable-content-container) {
      width: 100%;
      box-sizing: border-box;
    }

    /* The expand chip sits under the centred text, not off its last line. */
    :global(.trakt-clamped-text) {
      flex-direction: column;
      align-items: center;
    }

    :global(.line-clamp-content) {
      align-self: stretch;
    }
  }

  /* Three lines on the text's own 1.5 pitch: a clamped overview runs three,
     so the actions below do not move when it lands. */
  .header-overview-skeleton {
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .overview-skeleton-line {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: calc(var(--font-size-text) * 1.5);
  }

  .header-actions {
    /* The summary page's tray less the two 40px seats this one does not
       carry, so the watch pill keeps the page's exact measure. */
    --episode-tray-width: calc(
      var(--ni-280) - 2 * (var(--ni-40) + var(--gap-xs))
    );

    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: var(--ni-10);

    // Match the tray's height so the area never collapses while loading.
    min-height: var(--ni-56);
  }

  /* The tray sits centred; on a surface of its own it needs no lift. */
  .header-actions-bar,
  .header-actions-skeleton {
    display: flex;
    justify-content: center;
  }

  .header-actions-bar :global(.trakt-summary-actions-bar) {
    --summary-actions-bar-width: var(--episode-tray-width);
    --summary-actions-bar-shadow: none;
  }

  /* Social pill and rating mark, centred together. */
  .header-social {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: var(--gap-m);

    min-height: var(--ni-40);

    :global(.trakt-social-activities-button-link-wrapper) {
      align-self: center;
      margin-top: 0;
    }
  }
</style>
