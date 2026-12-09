<script lang="ts">
  import CaretRightIcon from "$lib/components/icons/CaretRightIcon.svelte";
  import ClockIcon from "$lib/components/icons/ClockIcon.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import LiveDot from "$lib/components/live-dot/LiveDot.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import { getLocale, languageTag } from "$lib/features/i18n";
  import * as m from "$lib/features/i18n/messages.ts";
  import { toCompactTimeAgo } from "$lib/utils/formatting/date/toCompactTimeAgo.ts";
  import { toHumanDuration } from "$lib/utils/formatting/date/toHumanDuration.ts";
  import { toHumanTimeAgo } from "$lib/utils/formatting/date/toHumanTimeAgo.ts";
  import { episodeNumberLabel } from "$lib/utils/intl/episodeNumberLabel.ts";
  import { time } from "$lib/utils/timing/time.ts";
  import { toRemainingClock } from "./_internal/toRemainingClock.ts";
  import { toWatchingProgress } from "./_internal/toWatchingProgress.ts";
  import { useWatchingClock } from "./_internal/useWatchingClock.ts";
  import type { ProfileWatchState } from "./models/ProfileWatchState.ts";

  type Status = Exclude<ProfileWatchState, { kind: "none" }>;

  const { status, name }: { status: Status; name: string } = $props();

  const clock = useWatchingClock();
  // The shared clock replays nothing, so a status mounted between ticks has
  // no time yet; until the next second it reads the wall clock.
  const now = $derived($clock ?? Date.now());
  const { track } = useTrack(AnalyticsEvent.WatchingNowOpen);

  const item = $derived(status.item);
  const code = $derived(
    item.type === "episode"
      ? episodeNumberLabel({
        seasonNumber: item.season,
        episodeNumber: item.number,
      })
      : null,
  );

  const timeLabel = $derived.by(() => {
    if (status.kind === "live") {
      return m.tag_text_remaining_duration({
        duration: toRemainingClock({
          startedAt: status.nowPlaying.startedAt,
          expiresAt: status.nowPlaying.expiresAt,
          now,
        }),
      });
    }

    // Under a minute the narrow format reads "in 0m"; a minute is the floor.
    const at = Math.min(status.at.getTime(), now - time.minutes(1));
    return toCompactTimeAgo(new Date(now), new Date(at), languageTag());
  });

  const meta = $derived(code ? `${code} · ${timeLabel}` : `· ${timeLabel}`);

  const label = $derived.by(() => {
    if (status.kind === "live") {
      const { remaining } = toWatchingProgress({
        startedAt: status.nowPlaying.startedAt,
        expiresAt: status.nowPlaying.expiresAt,
        now,
      });
      const left = toHumanDuration(
        { minutes: Math.ceil(remaining / time.minutes(1)), unitDisplay: "long" },
        languageTag(),
      );

      return item.type === "episode"
        ? m.link_label_profile_watching_episode({
          name,
          title: item.title,
          season: `${item.season}`,
          episode: `${item.number}`,
          time: left,
        })
        : m.link_label_profile_watching_movie({
          name,
          title: item.title,
          time: left,
        });
    }

    const ago = toHumanTimeAgo(new Date(now), status.at, getLocale());

    return item.type === "episode"
      ? m.link_label_profile_last_watched_episode({
        name,
        title: item.title,
        season: `${item.season}`,
        episode: `${item.number}`,
        time: ago,
      })
      : m.link_label_profile_last_watched_movie({
        name,
        title: item.title,
        time: ago,
      });
  });

  const tone = $derived(
    status.kind === "live" && status.nowPlaying.action === "checkin"
      ? "purple"
      : "green",
  );
</script>

<!-- One link, the whole line: what they are watching, or for an hour after
     it ends, what they last watched. Only the title gives way to a narrow
     row; the episode code and the time always read in full. -->
<div
  class="trakt-watching-now-profile-status"
  data-state={status.kind}
  data-tone={tone}
>
  <Link
    href={item.href}
    color="inherit"
    underline="none"
    {label}
    onclick={() => track({ source: "profile" })}
  >
    <span class="status-lead">
      {#if status.kind === "live"}
        <LiveDot color={tone} />
      {:else}
        <span class="status-clock"><ClockIcon /></span>
      {/if}
    </span>
    <span class="status-label">
      {status.kind === "live"
        ? m.text_social_watching_status()
        : m.text_profile_last_watched()}
    </span>
    <span class="status-title">{item.title}</span>
    <span class="status-meta">{meta}</span>
    <span class="status-caret"><CaretRightIcon /></span>
  </Link>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-watching-now-profile-status {
    --status-color: var(--color-watching-live);
    --status-height: var(--ni-22);
    --status-font-size: var(--ni-12);
    --status-padding-start: calc(var(--ni-4) * 2);
    --status-padding-end: var(--ni-10);
    --status-surface: color-mix(in srgb, var(--status-color) 14%, transparent);
    --status-surface-hover: color-mix(
      in srgb,
      var(--status-color) 20%,
      transparent
    );
    --status-ink: var(--color-watching-chip-text);

    display: flex;
    min-inline-size: 0;
    max-inline-size: 100%;

    &[data-tone="purple"] {
      --status-color: var(--color-background-purple);
      --status-ink: color-mix(
        in srgb,
        var(--status-color) 22%,
        var(--color-text-primary)
      );
    }

    &[data-state="recent"] {
      --status-surface: color-mix(
        in srgb,
        var(--color-foreground) 6%,
        transparent
      );
      --status-surface-hover: color-mix(
        in srgb,
        var(--color-foreground) 10%,
        transparent
      );
      --status-ink: var(--color-text-secondary);
    }

    @include for-tablet-lg {
      --status-height: calc(var(--ni-24) + var(--ni-2));
      --status-font-size: calc(var(--ni-12) + var(--ni-1));
    }

    @include for-tablet-sm-and-below {
      --status-height: var(--ni-30);
      --status-font-size: calc(var(--ni-12) + var(--ni-1));
      --status-padding-start: var(--ni-10);
      --status-padding-end: var(--ni-12);
    }

    :global(.trakt-link) {
      position: relative;

      display: inline-flex;
      align-items: center;
      gap: var(--ni-4);

      min-inline-size: 0;
      max-inline-size: 100%;
      block-size: var(--status-height);
      box-sizing: border-box;
      padding-inline: var(--status-padding-start) var(--status-padding-end);

      border-radius: var(--border-radius-pill);
      background-color: var(--status-surface);
      color: var(--status-ink);

      transition: background-color var(--transition-increment) ease-out;

      // A 44px target around a shorter pill.
      &::after {
        content: "";
        position: absolute;
        inset-inline: 0;
        inset-block: calc(50% - var(--ni-22));
      }

      @include for-mouse {
        &:hover {
          background-color: var(--status-surface-hover);
        }
      }
    }
  }

  .status-lead {
    display: flex;
    flex: none;
    margin-inline-end: var(--ni-3);
  }

  .status-clock {
    display: flex;

    :global(svg) {
      inline-size: calc(var(--ni-10) + var(--ni-1));
      block-size: calc(var(--ni-10) + var(--ni-1));
    }
  }

  // Each span carries its own size: the app sets bare spans in body text.
  .status-label,
  .status-title,
  .status-meta {
    font-size: var(--status-font-size);
    line-height: 1;
    white-space: nowrap;
  }

  .status-label,
  .status-meta {
    flex: none;
  }

  .status-title {
    flex: 0 1 auto;
    min-inline-size: 0;
    margin-inline: var(--ni-2);

    overflow: hidden;
    text-overflow: ellipsis;

    font-weight: 700;
    color: var(--color-text-primary);
  }

  .status-meta {
    font-variant-numeric: tabular-nums;
  }

  .status-caret {
    display: flex;
    flex: none;

    :global(svg) {
      inline-size: var(--ni-10);
      block-size: var(--ni-10);
    }
  }
</style>
