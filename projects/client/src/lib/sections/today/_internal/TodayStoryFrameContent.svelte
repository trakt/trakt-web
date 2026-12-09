<script lang="ts">
  import { useIs24HourClock } from "$lib/features/auth/stores/useIs24HourClock.ts";
  import { episodeNumberLabel } from "$lib/utils/intl/episodeNumberLabel.ts";
  import WatchedTag from "$lib/components/media/tags/WatchedTag.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import { useUser } from "$lib/features/auth/stores/useUser.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import FlipCard from "$lib/components/card/FlipCard.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import InfoIcon from "$lib/components/icons/InfoIcon.svelte";
  import StemTag from "$lib/components/tags/StemTag.svelte";
  import UserRating from "$lib/sections/components/UserRating.svelte";
  import WatchlistAction from "$lib/sections/media-actions/watchlist/WatchlistAction.svelte";
  import { pointerWithin } from "$lib/utils/actions/pointerWithin.ts";
  import { toDisplayableName } from "$lib/utils/profile/toDisplayableName.ts";
  import { time } from "$lib/utils/timing/time.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import UserTierRing from "$lib/features/vip-veteran/UserTierRing.svelte";
  import { onMount } from "svelte";
  import TodayCommentBubble from "./TodayCommentBubble.svelte";
  import TodayFaces from "./TodayFaces.svelte";
  import TodayForYouAction from "./TodayForYouAction.svelte";
  import TodayMilestoneChip from "./TodayMilestoneChip.svelte";
  import TodayPosterDetails from "../TodayPosterDetails.svelte";
  import type { UserProfile } from "$lib/requests/models/UserProfile.ts";
  import type { TodayStoryFrameContentProps } from "./TodayStoryFrameContentProps.ts";
  import TodayStoryTapZones from "./TodayStoryTapZones.svelte";
  import { toFrameMedia } from "./toFrameMedia.ts";
  import { hasWatchedToo } from "./hasWatchedToo.ts";
  import { toFriendActionLabel } from "./toFriendActionLabel.ts";
  import { toFriendActionTime } from "./toFriendActionTime.ts";

  const HOVER_EXIT_MARGIN = 16;
  const BACK_PRELOAD_DELAY = time.seconds(0.25);

  let {
    frame,
    isFlipped = $bindable(false),
    isHinting = false,
    onTap,
    onPressStart,
    onPressEnd,
  }: TodayStoryFrameContentProps = $props();

  const { is24Hour } = useIs24HourClock();

  const { history } = useUser();
  const { track: trackAction } = useTrack(AnalyticsEvent.TodayAction);

  const trackActionTap = (event: MouseEvent) => {
    if (!(event.target instanceof Element) || !event.target.closest("button")) {
      return;
    }

    trackAction({
      action: frame.type === "for-you" ? "mark-as-watched" : "watchlist",
      frame: frame.type,
    });
  };

  const media = $derived(toFrameMedia(frame));
  const isWatchedToo = $derived(
    frame.type !== "for-you" && hasWatchedToo({ history: $history, media }),
  );

  let hasPreloadedBack = $state(false);
  const showBack = $derived(hasPreloadedBack || isFlipped);

  onMount(() => {
    const timeout = setTimeout(() => {
      hasPreloadedBack = true;
    }, BACK_PRELOAD_DELAY);

    return () => clearTimeout(timeout);
  });
  const rating = $derived.by(() => {
    if (frame.type === "friend") return frame.action.rating;
    if (frame.type === "summary") return frame.story.averageRating;
    return null;
  });
  const milestone = $derived.by(() => {
    if (frame.type === "friend") return frame.action.milestone;
    if (frame.type === "summary") return frame.story.milestone;
    return null;
  });
</script>

<div class="trakt-today-story-frame-content" data-type={frame.type}>
  <div class="frame-poster">
    <div
      class="poster-hit"
      use:pointerWithin={{
        onChange: (isWithin) => (isFlipped = isWithin),
        exitMargin: HOVER_EXIT_MARGIN,
      }}
    >
      <div
        class="poster-card"
        class:is-flipped={isFlipped}
        data-milestone={milestone?.type}
      >
        {#if rating != null && !isFlipped}
          <div class="poster-rating">
            <StemTag>
              <UserRating {rating} size="small" />
            </StemTag>
          </div>
        {/if}
        {#if isWatchedToo && !isFlipped}
          <div class="poster-watched">
            <WatchedTag variant="full" />
          </div>
        {:else if isHinting && !isFlipped}
          <div class="poster-hint">
            <InfoIcon />
            <span>{m.tag_today_tap_details()}</span>
          </div>
        {/if}
        <FlipCard
          {isFlipped}
          --border-radius-flip-card="var(--border-radius-l)"
          --height-flip-card="100%"
        >
          {#snippet front()}
            <div class="poster-face">
              <CrossOriginImage
                src={media.poster.url.medium}
                alt={m.image_alt_media_poster({ title: media.title })}
              />
            </div>
          {/snippet}
          {#snippet back()}
            <div class="poster-face is-back">
              {#if showBack}
                <TodayPosterDetails
                  {media}
                  onOpenMedia={() =>
                    trackAction({ action: "details", frame: frame.type })}
                />
              {/if}
            </div>
          {/snippet}
        </FlipCard>
      </div>
      {#if onTap && onPressStart && onPressEnd}
        <TodayStoryTapZones {isFlipped} {onTap} {onPressStart} {onPressEnd} />
      {/if}
    </div>
  </div>

  {#if frame.type === "friend" && frame.action.comment}
    <div class="frame-comment">
      <TodayCommentBubble comment={frame.action.comment} />
    </div>
  {/if}

  <div class="frame-footer">
    {#if frame.type === "for-you"}
      <div class="frame-text">
        <p class="ellipsis">
          <span class="tag uppercase bold frame-kicker">
            {frame.item.type === "up-next"
              ? m.tag_text_today_new_episode()
              : m.tag_text_today_released()}
          </span>
          {#if frame.item.type === "up-next"}
            <span class="tag secondary">
              · {episodeNumberLabel({
                seasonNumber: frame.item.entry.season,
                episodeNumber: frame.item.entry.number,
              })} · {frame.item.entry.title}
            </span>
          {/if}
        </p>
        <h2 class="frame-headline">{media.title}</h2>
      </div>
    {/if}

    {#if frame.type === "summary"}
      <div class="frame-text">
        <h2 class="frame-headline">
          {m.text_today_friends_watched({ count: frame.story.users.length })}
        </h2>
        <div class="frame-meta">
          <div class="frame-faces">
            <TodayFaces users={frame.story.users} />
          </div>
          {#if frame.story.milestone}
            <TodayMilestoneChip milestone={frame.story.milestone} />
          {/if}
        </div>
      </div>
    {/if}

    {#if frame.type === "friend"}
      <div class="frame-text">
        <div class="frame-person">
          {#snippet avatar(user: UserProfile)}
            <span class="frame-avatar">
              <UserTierRing member={user}>
                <CrossOriginImage
                  src={user.avatar.url}
                  fallback={user.avatar.fallback}
                  alt={user.avatar.url === user.avatar.fallback
                    ? m.image_alt_user_no_photo({ username: user.username })
                    : m.image_alt_user_avatar({ username: user.username })}
                />
              </UserTierRing>
            </span>
          {/snippet}
          {#if frame.action.user.slug}
            <Link
              href={UrlBuilder.profile.user(frame.action.user.slug)}
              onclick={() =>
                trackAction({ action: "profile", frame: frame.type })}
            >
              {@render avatar(frame.action.user)}
            </Link>
          {:else}
            {@render avatar(frame.action.user)}
          {/if}
          <div class="frame-person-info">
            <p class="bold ellipsis">{toDisplayableName(frame.action.user)}</p>
            <p class="small ellipsis">{toFriendActionLabel(frame.action)}</p>
            <p class="small secondary ellipsis">
              {toFriendActionTime(frame.action.activityAt, new Date(), $is24Hour)}
            </p>
          </div>
          {#if frame.action.milestone}
            <TodayMilestoneChip milestone={frame.action.milestone} />
          {/if}
        </div>
      </div>
    {/if}

    <div class="frame-actions" role="presentation" onclick={trackActionTap}>
      {#if frame.type === "for-you"}
        <TodayForYouAction item={frame.item} />
      {:else}
        <WatchlistAction
          style="action"
          type={frame.story.media.type}
          title={frame.story.media.title}
          media={frame.story.media}
        />
      {/if}
    </div>
  </div>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-today-story-frame-content {
    display: flex;
    flex-direction: column;
    gap: var(--gap-m);
    flex-grow: 1;
    min-height: 0;

    .frame-poster {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-grow: 1;
      min-height: 0;

      container-type: size;
    }

    .poster-hit {
      position: relative;

      width: min(100cqw, 100cqh * 2 / 3);
      aspect-ratio: 2 / 3;
    }

    .poster-card {
      position: absolute;
      inset: 0;

      &.is-flipped {
        z-index: calc(var(--layer-floating) + 1);
        pointer-events: none;
      }
    }

    .poster-rating {
      --color-background-stem-tag: var(--color-background-indicator-tag);
      --color-foreground-stem-tag: var(--color-text-indicator-tag);

      position: absolute;
      bottom: var(--gap-s);
      inset-inline-end: var(--gap-s);
      z-index: var(--layer-floating);
    }

    .poster-hint {
      position: absolute;
      inset-block-end: var(--gap-s);
      inset-inline: 0;
      z-index: var(--layer-floating);

      width: fit-content;
      max-width: 40%;
      margin-inline: auto;
      padding: var(--ni-4) var(--ni-10);

      display: none;
      align-items: center;
      gap: var(--ni-4);

      border-radius: var(--border-radius-xxl);
      background: color-mix(in srgb, var(--shade-940) 70%, transparent);
      color: var(--shade-10);
      font-size: var(--font-size-text-small);
      font-weight: 700;
      text-align: center;
      white-space: normal;

      :global(svg) {
        width: var(--ni-14);
        height: var(--ni-14);
      }

      @include for-touch {
        display: flex;
      }
    }

    .poster-watched {
      position: absolute;
      bottom: 0;
      left: 50%;
      z-index: var(--layer-floating);

      max-width: calc(100% - var(--gap-m));
      transform: translate(-50%, 50%);
    }

    .poster-card[data-milestone] .poster-face {
      box-shadow:
        0 0 0 var(--border-thickness-xs) var(--purple-400),
        0 0 var(--ni-40) color-mix(in srgb, var(--purple-500) 55%, transparent);
    }

    .poster-card[data-milestone="series-end"] .poster-face {
      animation: today-milestone-glow 2.4s ease-in-out infinite alternate;
    }

    .poster-face {
      box-sizing: border-box;
      height: 100%;
      overflow: hidden;

      border-radius: var(--border-radius-l);
      box-shadow: var(--shadow-base);

      :global(img) {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      &.is-back {
        border: var(--border-thickness-xxs) solid var(--color-border);
        background: var(--color-card-background);
      }
    }

    .frame-comment {
      position: relative;
      z-index: var(--layer-raised);
      flex-shrink: 0;
    }

    .frame-footer {
      position: relative;
      z-index: var(--layer-raised);

      display: flex;
      align-items: center;
      gap: var(--gap-m);
      flex-shrink: 0;
      min-height: var(--ni-64);
    }

    .frame-meta {
      display: flex;
      align-items: center;
      gap: var(--gap-s);
    }

    .frame-actions {
      position: relative;
      z-index: var(--layer-raised);

      display: flex;
      flex-shrink: 0;
      gap: var(--gap-s);
    }

    .frame-text {
      display: flex;
      flex-direction: column;
      gap: var(--gap-xs);
      flex-grow: 1;
      min-width: 0;
    }

    .frame-kicker {
      color: var(--color-text-emphasis);
    }

    .frame-headline {
      margin: 0;
    }

    .frame-faces {
      display: flex;
      margin-inline: calc(-1 * var(--border-thickness-xs))
        calc(-1 * var(--ni-8));
    }

    .frame-person {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--gap-s);

      .frame-avatar {
        display: block;
        width: var(--ni-44);
        height: var(--ni-44);

        &:has(:global(.trakt-user-tier-ring.is-classic)) {
          display: contents;
        }

        :global(.trakt-user-tier-ring.is-classic img) {
          width: var(--ni-44);
          height: var(--ni-44);

          border: var(--border-thickness-xs) solid var(--purple-500);
          border-radius: 50%;
        }
      }

      :global(.trakt-link:focus-visible .trakt-user-tier-ring.is-classic img) {
        outline: var(--border-thickness-xs) solid var(--color-link-active);
        outline-offset: var(--ni-2);
      }

      :global(.trakt-link:focus-visible .frame-avatar) {
        border-radius: 50%;
        outline: var(--border-thickness-xs) solid var(--color-link-active);
        outline-offset: var(--ni-2);
      }
    }

    .frame-person-info {
      display: flex;
      flex-direction: column;
      flex: 1 1 var(--ni-120);
      min-width: 0;
    }
  }

  @keyframes today-milestone-glow {
    from {
      box-shadow:
        0 0 0 var(--border-thickness-xs) var(--purple-400),
        0 0 var(--ni-24) color-mix(in srgb, var(--purple-500) 35%, transparent);
    }
    to {
      box-shadow:
        0 0 0 var(--border-thickness-xs) var(--purple-300),
        0 0 var(--ni-64) color-mix(in srgb, var(--purple-400) 75%, transparent);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .trakt-today-story-frame-content .poster-card .poster-face {
      animation: none;
    }
  }
</style>
