<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import { languageTag } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import { getDayKey } from "$lib/utils/date/getDayKey.ts";
  import { toGroupedNumber } from "$lib/utils/formatting/number/toGroupedNumber.ts";
  import StreakIcon from "./icons/StreakIcon.svelte";
  import type { StreakShelfDay as StreakShelfDayModel } from "./models/StreakShelfDay.ts";
  import StreakEmbers from "./StreakEmbers.svelte";
  import StreakShelfDay from "./StreakShelfDay.svelte";
  import type { StreakShelfProps } from "./StreakShelfProps.ts";
  import StreakShelfTray from "./StreakShelfTray.svelte";
  import { toStreakMood } from "./toStreakMood.ts";

  const {
    count,
    best,
    week,
    days,
    milestone,
    isPunched,
    isLinkDisabled,
    href,
  }: StreakShelfProps = $props();

  const COMPACT_MAX_WIDTH = 849;

  let width = $state(0);
  const isCompact = $derived(width > 0 && width <= COMPACT_MAX_WIDTH);

  const { track } = useTrack(AnalyticsEvent.Drilldown);
  const mood = $derived(toStreakMood({ week, count }));

  const formatCount = (value: number) => toGroupedNumber(value, languageTag());
  const daysText = (value: number) =>
    value === 1
      ? m.text_streak_day_single()
      : m.text_streak_days_count({ count: formatCount(value) });

  const kicker = $derived.by(() => {
    if (mood === "perfect") return m.text_streak_shelf_kicker_perfect_week();
    if (mood === "at-risk") return m.text_streak_shelf_kicker_at_risk();
    return m.text_streak_shelf_kicker_days();
  });

  const bestText = $derived(
    best > 0 ? m.text_streak_shelf_best({ days: daysText(best) }) : null,
  );

  const sub = $derived.by(() => {
    if (mood === "empty") return m.text_streak_shelf_sub_empty();
    if (mood === "at-risk") return m.text_streak_shelf_sub_at_risk();

    const lead =
      mood === "perfect"
        ? m.text_streak_shelf_sub_perfect_week()
        : m.text_streak_shelf_sub_kept();

    return bestText ? `${lead} ${bestText}` : lead;
  });

  const title = $derived.by(() => {
    if (count === 0) return m.text_streak_shelf_title_empty();
    if (count === 1) return m.text_streak_shelf_title_single();
    return m.text_streak_shelf_title_count({ count: formatCount(count) });
  });

  let selectedKey = $state<string | null>(null);
  const trayDay = $derived(
    isCompact
      ? (days.find((day) => getDayKey(day.date) === selectedKey) ?? null)
      : null,
  );

  const toggleDay = (day: StreakShelfDayModel) => {
    const key = getDayKey(day.date);
    const isOpening = selectedKey !== key;
    selectedKey = isOpening ? key : null;
    if (isOpening) track({ source: "stats", type: "streak-tray" });
  };

  const trackDay = () => track({ source: "stats", type: "streak-day" });
  const trackItem = () => track({ source: "stats", type: "streak-item" });
</script>

{#snippet flame(size: "lead" | "head")}
  <span class="shelf-flame" data-size={size} class:is-popping={isPunched}>
    {#key milestone}
      <span class="shelf-flame-body" class:is-flaring={milestone != null}>
        <StreakIcon {count} />
      </span>

      {#if milestone != null}
        <StreakEmbers />
      {/if}
    {/key}
  </span>
{/snippet}

<div class="trakt-streak-shelf" data-mood={mood} bind:clientWidth={width}>
  <div class="shelf-lead">
    <Link
      {href}
      noscroll
      replacestate
      disabled={isLinkDisabled}
      color="inherit"
    >
      {@render flame("lead")}

      <span class="shelf-meta">
        {#key milestone}
          <span class="shelf-count" class:is-flipping={milestone != null}>
            {formatCount(count)}
          </span>
        {/key}
        <span class="shelf-kicker">{kicker}</span>
        <span class="shelf-sub">{sub}</span>
      </span>
    </Link>
  </div>

  <div class="shelf-head">
    <Link
      {href}
      noscroll
      replacestate
      disabled={isLinkDisabled}
      color="inherit"
    >
      {@render flame("head")}

      <span class="shelf-meta">
        <span class="shelf-title">{title}</span>
        <span class="shelf-sub">{sub}</span>
      </span>
    </Link>
  </div>

  <div class="shelf-week">
    {#each days as day (day.date.getTime())}
      <StreakShelfDay
        {day}
        isPerfectWeek={week.isPerfect}
        {isCompact}
        isInteractive={!isLinkDisabled}
        isSelected={trayDay === day}
        onSelect={() => toggleDay(day)}
        onOpenDay={trackDay}
        onOpenItem={trackItem}
      />
    {/each}
  </div>

  {#if trayDay}
    <StreakShelfTray
      day={trayDay}
      isPerfectWeek={week.isPerfect}
      onOpenItem={trackItem}
    />
  {/if}
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-streak-shelf {
    --shelf-slot-width: var(--ni-44);

    position: relative;
    box-sizing: border-box;
    min-height: calc(108 * var(--ni-1));
    padding-inline: var(--ni-24);

    display: flex;
    align-items: center;
    gap: var(--ni-28);

    border-radius: var(--border-radius-xl);
    background-color: var(--color-segmented-track-background);
    box-shadow: inset 0 0 0 var(--border-thickness-xxs)
      var(--color-segmented-track-border);
    backdrop-filter: blur(var(--ni-8));

    @container streak-card (max-width: 849px) {
      min-height: 0;
      padding: var(--ni-16) var(--ni-14) var(--ni-14);

      flex-direction: column;
      align-items: stretch;
      gap: var(--ni-14);
    }
  }

  .shelf-lead {
    flex: none;
    width: calc(250 * var(--ni-1));

    :global(.trakt-link) {
      display: flex;
      align-items: center;
      gap: var(--ni-14);

      border-radius: var(--border-radius-xl);
      text-decoration: none;
      color: inherit;
    }

    :global(.trakt-link:focus-visible) {
      box-shadow: 0 0 0 var(--ni-2) var(--color-streak-dot-pending-ring);
    }

    @container streak-card (max-width: 849px) {
      display: none;
    }
  }

  .shelf-head {
    display: none;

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

    @container streak-card (max-width: 849px) {
      display: block;
    }
  }

  .shelf-flame {
    position: relative;
    flex: none;
    width: var(--flame-box);
    height: var(--flame-box);

    display: flex;
    align-items: center;
    justify-content: center;

    &[data-size="lead"] {
      --flame-box: var(--ni-44);
      --flame-size: calc(34 * var(--ni-1));
    }

    &[data-size="head"] {
      --flame-box: var(--ni-32);
      --flame-size: calc(26 * var(--ni-1));
    }

    :global(svg) {
      width: var(--flame-size);
      height: var(--flame-size);
    }

    &.is-popping {
      animation: shelf-flame-pop 560ms cubic-bezier(0.3, 0, 0.2, 1);
    }
  }

  .trakt-streak-shelf[data-mood="perfect"] .shelf-flame {
    filter: drop-shadow(0 0 var(--ni-10) var(--color-streak-glow));
  }

  .shelf-flame-body {
    display: flex;
    transform-origin: 50% 90%;

    &.is-flaring {
      animation: shelf-flame-flare 900ms ease-out both;
    }
  }

  .shelf-meta {
    flex: 1;
    min-width: 0;

    display: flex;
    flex-direction: column;
  }

  .shelf-count {
    display: inline-block;

    font-size: calc(34 * var(--ni-1));
    line-height: var(--ni-38);
    font-weight: 700;
    letter-spacing: -0.03em;
    font-variant-numeric: tabular-nums;
    color: var(--color-text-primary);

    &.is-flipping {
      animation: shelf-count-flip 420ms cubic-bezier(0.3, 1.5, 0.5, 1) both;
    }
  }

  .trakt-streak-shelf[data-mood="empty"] .shelf-count {
    color: var(--color-streak-ink-muted);
  }

  .shelf-kicker {
    @include label;
    color: var(--color-text-secondary);
  }

  .trakt-streak-shelf[data-mood="at-risk"] .shelf-kicker {
    color: var(--color-text-emphasis);
  }

  .trakt-streak-shelf[data-mood="perfect"] .shelf-kicker {
    color: var(--color-text-primary);
  }

  .shelf-sub {
    margin-top: var(--ni-2);
    font-size: var(--font-size-text-small);
    line-height: var(--ni-16);
    color: var(--color-text-secondary);
  }

  .trakt-streak-shelf[data-mood="at-risk"] .shelf-sub {
    color: var(--color-text-emphasis);
  }

  .shelf-title {
    font-size: var(--ni-18);
    line-height: var(--ni-22);
    font-weight: 700;
    color: var(--color-text-primary);
  }

  .shelf-week {
    flex: 1;
    min-width: 0;

    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: var(--ni-8);
    align-items: end;

    @container streak-card (max-width: 849px) {
      gap: var(--ni-4);
    }
  }

  @keyframes shelf-flame-flare {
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

  @keyframes shelf-flame-pop {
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

  @keyframes shelf-count-flip {
    from {
      transform: rotateX(-90deg);
    }
    to {
      transform: rotateX(0);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .shelf-flame.is-popping,
    .shelf-flame-body.is-flaring,
    .shelf-count.is-flipping {
      animation: none;
    }
  }
</style>
