<script lang="ts">
  import SwipeX from "$lib/components/gestures/SwipeX.svelte";
  import CaretLeftIcon from "$lib/components/icons/CaretLeftIcon.svelte";
  import CaretRightIcon from "$lib/components/icons/CaretRightIcon.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import ArtworkPlaceholder from "$lib/components/skeleton/ArtworkPlaceholder.svelte";
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import Spoiler from "$lib/features/spoilers/components/Spoiler.svelte";
  import StemSwipeIndicator from "$lib/sections/media-actions/_internal/StemSwipeIndicator.svelte";
  import SummaryPosterTags from "$lib/sections/summary/components/_internal/SummaryPosterTags.svelte";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import { useWatchCount } from "$lib/stores/useWatchCount";
  import { of } from "rxjs";
  import type { EpisodeDetailsStillProps } from "./EpisodeDetailsStillProps.ts";
  import EpisodeInfoPoster from "./EpisodeInfoPoster.svelte";

  const {
    show,
    entry,
    episode,
    hasEpisodeNavigation,
    previousLink,
    nextLink,
    onSwipe,
    onHistoryOpen,
  }: EpisodeDetailsStillProps = $props();

  const isTouch = useMedia(WellKnownMediaQuery.touch);

  const kicker = $derived(m.text_episode_number_label({ number: episode }));

  const { watchCount } = $derived(
    entry && show
      ? useWatchCount({ show, episode: entry, type: "episode" })
      : { watchCount: of(0) },
  );
  const postCreditsCount = $derived(entry?.postCredits?.length ?? 0);
</script>

{#snippet cover()}
  {#if entry && show}
    <EpisodeInfoPoster
      {show}
      episode={entry}
      {onHistoryOpen}
      showTags={false}
    />
  {:else}
    <div class="still-placeholder">
      <ArtworkPlaceholder colors={show?.colors} radius="var(--still-radius)" />
    </div>
  {/if}
{/snippet}

{#snippet arrow(
  link: typeof previousLink,
  label: string,
  icon: typeof CaretLeftIcon,
)}
  {@const Icon = icon}
  {#if link}
    <span class="still-arrow">
      <Link {...link} {label}>
        <Icon />
      </Link>
    </span>
  {:else}
    <span class="still-arrow is-disabled" aria-hidden="true">
      <Icon />
    </span>
  {/if}
{/snippet}

<div class="trakt-episode-details-still">
  <div class="still-media">
    {#if $isTouch && hasEpisodeNavigation}
      <SwipeX
        children={cover}
        directions={["left", "right"]}
        classList="episode-still-swipe"
        onSwipe={(state) =>
          onSwipe(state.direction === "right" ? "right" : "left")}
      >
        {#snippet indicator({ isActive, direction })}
          {#if direction === "right"}
            <StemSwipeIndicator
              {isActive}
              disabled={previousLink == null}
              --color-gesture-active="var(--color-foreground)"
            >
              <CaretLeftIcon />
            </StemSwipeIndicator>
          {/if}

          {#if direction === "left"}
            <StemSwipeIndicator
              {isActive}
              disabled={nextLink == null}
              --color-gesture-active="var(--color-foreground)"
            >
              <CaretRightIcon />
            </StemSwipeIndicator>
          {/if}
        {/snippet}
      </SwipeX>
    {:else}
      {@render cover()}
    {/if}

    <span class="still-scrim" aria-hidden="true"></span>
    <span class="still-ring" aria-hidden="true"></span>

    <!-- Inside the frame, not on its edge: the edge sits under the drawer's
         header, and the bottom belongs to the title. -->
    {#if entry && show}
      <div class="still-tags">
        <SummaryPosterTags
          {postCreditsCount}
          watchCount={$watchCount}
          onWatchCountClick={onHistoryOpen}
        />
      </div>
    {/if}
  </div>

  <div class="still-caption">
    <div class="still-text">
      <span class="still-kicker">{kicker}</span>

      {#if entry && show}
        <Spoiler media={entry} {show} type="episode">
          <p class="still-title ellipsis">{entry.title}</p>
        </Spoiler>
      {:else}
        <div class="still-title-skeleton">
          <Skeleton width="60%" height="var(--ni-24)" />
        </div>
      {/if}
    </div>

    {#if hasEpisodeNavigation}
      <div class="still-arrows">
        {@render arrow(
          previousLink,
          m.button_label_previous_episode(),
          CaretLeftIcon,
        )}
        {@render arrow(nextLink, m.button_label_next_episode(), CaretRightIcon)}
      </div>
    {/if}
  </div>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  /*
    The still is the drawer's hero: a 16:9 frame whose lower third dissolves
    into the drawer, so the episode title sits on the image rather than under
    it. A hairline ring brightens at the top and fades out with the image.
  */
  .trakt-episode-details-still {
    --still-radius: var(--border-radius-l);

    position: relative;
    width: 100%;

    :global(.trakt-summary-poster-container) {
      --summary-poster-width: 100%;
      --summary-poster-radius: var(--still-radius);
      --summary-poster-shadow: none;

      width: 100%;
    }
  }

  .still-media {
    position: relative;
    width: 100%;
  }

  .still-placeholder {
    width: 100%;
    aspect-ratio: 16 / 9;
  }

  .still-scrim,
  .still-ring {
    position: absolute;
    inset: 0;

    border-radius: var(--still-radius);
    pointer-events: none;
  }

  .still-scrim {
    background: linear-gradient(
      180deg,
      transparent 35%,
      color-mix(in srgb, var(--color-drawer-background) 55%, transparent) 70%,
      var(--color-drawer-background) 100%
    );
  }

  .still-ring {
    padding: var(--ni-1);

    background: linear-gradient(
      180deg,
      color-mix(in srgb, var(--color-foreground) 28%, transparent),
      color-mix(in srgb, var(--color-foreground) 6%, transparent) 55%,
      transparent 90%
    );
    mask:
      linear-gradient(black 0 0) content-box,
      linear-gradient(black 0 0);
    mask-composite: exclude;
  }

  .still-tags {
    position: absolute;
    top: var(--ni-12);
    inset-inline-start: var(--ni-12);
    z-index: var(--layer-raised);

    display: flex;
    align-items: center;
    gap: var(--gap-xs);
  }

  .still-caption {
    position: absolute;
    inset-inline: var(--ni-16);
    bottom: var(--ni-14);

    display: flex;
    align-items: flex-end;
    gap: var(--gap-s);
  }

  .still-text {
    flex: 1;
    min-width: 0;

    display: flex;
    flex-direction: column;
    gap: var(--ni-2);
  }

  /* Set on the span itself: the global sheet sizes every bare span. */
  .still-kicker {
    @include label;
    color: var(--color-text-secondary);
  }

  .still-title {
    font-size: var(--ni-24);
    line-height: var(--ni-28);
    font-weight: 700;
    letter-spacing: -0.02em;
    color: var(--color-text-primary);
  }

  .still-title-skeleton {
    display: flex;
    align-items: center;
    height: var(--ni-28);
  }

  .still-arrows {
    flex-shrink: 0;

    display: flex;
    gap: var(--ni-6);
  }

  /* Glass discs over the image: a tint of the drawer, blurred, with a faint
     rim, so they read on any still without a hard button. */
  .still-arrow {
    display: flex;

    :global(.trakt-link),
    &.is-disabled {
      display: flex;
      align-items: center;
      justify-content: center;

      width: var(--ni-32);
      height: var(--ni-32);
      border-radius: 50%;

      color: var(--color-text-primary);
      background: color-mix(
        in srgb,
        var(--color-drawer-background) 55%,
        transparent
      );
      backdrop-filter: blur(var(--ni-10));
      box-shadow: inset 0 0 0 var(--ni-1)
        color-mix(in srgb, var(--color-foreground) 14%, transparent);

      transition: background-color var(--transition-increment) ease-in-out;
    }

    :global(svg) {
      width: var(--ni-14);
      height: var(--ni-14);
    }

    &.is-disabled {
      opacity: 0.35;
    }

    @include for-mouse {
      :global(.trakt-link:hover) {
        background: color-mix(
          in srgb,
          var(--color-foreground) 16%,
          transparent
        );
      }
    }
  }
</style>
