<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import { languageTag } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import { toGroupedNumber } from "$lib/utils/formatting/number/toGroupedNumber.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import StreakIcon from "./icons/StreakIcon.svelte";
  import type { StreakCardProps } from "./StreakCardProps.ts";
  import StreakDayDot from "./StreakDayDot.svelte";
  import StreakEmbers from "./StreakEmbers.svelte";
  import { toStreakMood } from "./toStreakMood.ts";

  const {
    count,
    week,
    milestone,
    isPunched,
    isLinkDisabled,
    href,
  }: StreakCardProps = $props();

  const isMouse = useMedia(WellKnownMediaQuery.mouse);
  const { track } = useTrack(AnalyticsEvent.Drilldown);

  const mood = $derived(toStreakMood({ week, count }));

  const countText = $derived(
    count === 1
      ? m.text_streak_day_single()
      : m.text_streak_days_count({
          count: toGroupedNumber(count, languageTag()),
        }),
  );
  const nudge = $derived.by(() => {
    if (mood === "empty") return m.text_streak_short_empty();
    if (mood === "at-risk") return m.text_streak_short_at_risk();
    if (mood === "perfect") return m.text_streak_short_perfect_week();
    return m.text_streak_short_kept();
  });

  const historyHref = UrlBuilder.history.home();
  const hasInteractiveDays = $derived($isMouse && !isLinkDisabled);

  const trackDay = () => track({ source: "stats", type: "streak-day" });
  const trackHistory = () => track({ source: "stats", type: "streak-history" });
</script>

{#snippet days(isInteractive: boolean)}
  <div class="streak-days">
    {#each week.days as day (day.date.getTime())}
      <StreakDayDot
        {day}
        isPerfectWeek={week.isPerfect}
        {isPunched}
        {isInteractive}
        onOpen={trackDay}
      />
    {/each}
  </div>
{/snippet}

<div class="trakt-streak-card" data-mood={mood}>
  <div class="streak-header">
    <Link
      {href}
      noscroll
      replacestate
      disabled={isLinkDisabled}
      color="inherit"
    >
      <span class="streak-flame" class:is-popping={isPunched}>
        {#key milestone}
          <span class="streak-flame-body" class:is-flaring={milestone != null}>
            <StreakIcon {count} />
          </span>

          {#if milestone != null}
            <StreakEmbers />
          {/if}
        {/key}
      </span>

      <span class="streak-meta">
        {#key milestone}
          <span class="streak-count" class:is-flipping={milestone != null}>
            {countText}
          </span>
        {/key}
        <span class="streak-nudge">{nudge}</span>
      </span>
    </Link>
  </div>

  {#if $isMouse}
    {@render days(hasInteractiveDays)}
  {:else}
    <div class="streak-history">
      <Link
        href={historyHref}
        label={m.link_label_streak_history()}
        color="inherit"
        disabled={isLinkDisabled}
        onclick={trackHistory}
      >
        {@render days(false)}
      </Link>
    </div>
  {/if}
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-streak-card {
    position: relative;
    box-sizing: border-box;
    height: var(--ni-64);
    padding-inline: var(--ni-18);

    display: flex;
    align-items: center;
    gap: var(--ni-20);

    border-radius: var(--border-radius-xl);
    background-color: var(--color-segmented-track-background);
    box-shadow: inset 0 0 0 var(--border-thickness-xxs)
      var(--color-segmented-track-border);
    backdrop-filter: blur(var(--ni-8));

    @container streak-card (max-width: 759px) {
      height: var(--ni-60);
      padding-inline: var(--ni-14);
      gap: var(--ni-10);
    }
  }

  .streak-header {
    flex: none;
    min-width: calc(170 * var(--ni-1));

    :global(.trakt-link) {
      display: flex;
      align-items: center;
      gap: var(--ni-10);

      border-radius: var(--border-radius-xl);
      text-decoration: none;
      color: inherit;
    }

    :global(.trakt-link:focus-visible) {
      box-shadow: 0 0 0 var(--ni-2) var(--color-streak-dot-pending-ring);
    }

    @container streak-card (max-width: 759px) {
      flex: 0 1 auto;
      min-width: 0;
    }
  }

  .streak-flame {
    --flame-size: var(--ni-44);

    position: relative;
    flex: none;
    width: var(--flame-size);
    height: var(--flame-size);

    display: flex;
    align-items: center;
    justify-content: center;

    :global(svg) {
      width: var(--flame-size);
      height: var(--flame-size);
    }

    @container streak-card (max-width: 759px) {
      --flame-size: var(--ni-40);
    }

    &.is-popping {
      animation: streak-flame-pop 560ms cubic-bezier(0.3, 0, 0.2, 1);
    }
  }

  .trakt-streak-card[data-mood="perfect"] .streak-flame {
    filter: drop-shadow(0 0 var(--ni-8) var(--color-streak-glow));
  }

  .streak-flame-body {
    display: flex;
    transform-origin: 50% 90%;

    &.is-flaring {
      animation: streak-flame-flare 900ms ease-out both;
    }
  }

  .streak-meta {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .streak-count {
    display: inline-block;

    font-size: var(--ni-18);
    line-height: var(--ni-22);
    font-weight: 700;
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    color: var(--color-text-primary);

    &.is-flipping {
      animation: streak-count-flip 420ms cubic-bezier(0.3, 1.5, 0.5, 1) both;
    }

    @container streak-card (max-width: 759px) {
      font-size: var(--ni-16);
      line-height: var(--ni-20);
    }
  }

  .trakt-streak-card[data-mood="empty"] .streak-count {
    color: var(--color-streak-ink-muted);
  }

  .streak-nudge {
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;

    font-size: var(--font-size-text-small);
    line-height: var(--ni-16);
    color: var(--color-text-secondary);
  }

  .trakt-streak-card[data-mood="at-risk"] .streak-nudge {
    color: var(--color-text-emphasis);
  }

  .streak-days {
    flex: 1;
    min-width: 0;

    display: flex;
    justify-content: center;
    gap: var(--ni-12);

    @container streak-card (max-width: 759px) {
      flex: none;
      margin-inline-start: auto;
      gap: var(--ni-4);
    }
  }

  .streak-history {
    flex: 1;
    min-width: 0;

    :global(.trakt-link) {
      box-sizing: border-box;
      height: var(--ni-44);
      padding-inline: 0;

      display: flex;
      align-items: center;
      justify-content: flex-end;

      border-radius: var(--border-radius-pill);
      text-decoration: none;
      color: var(--color-text-primary);
    }

    :global(.trakt-link:focus-visible) {
      background-color: color-mix(
        in srgb,
        var(--color-foreground) 10%,
        transparent
      );
    }
  }

  @keyframes streak-flame-flare {
    0%,
    100% {
      transform: scale(1);
      filter: none;
    }
    35% {
      transform: scale(1.3, 1.5);
      filter: drop-shadow(0 0 var(--ni-10) var(--orange-400));
    }
    70% {
      transform: scale(0.96);
    }
  }

  @keyframes streak-flame-pop {
    0%,
    100% {
      transform: scale(1);
    }
    35% {
      transform: scale(1.22) rotate(-4deg);
    }
    70% {
      transform: scale(0.96);
    }
  }

  @keyframes streak-count-flip {
    from {
      transform: rotateX(-90deg);
    }
    to {
      transform: rotateX(0);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .streak-flame.is-popping,
    .streak-flame-body.is-flaring,
    .streak-count.is-flipping {
      animation: none;
    }
  }
</style>
