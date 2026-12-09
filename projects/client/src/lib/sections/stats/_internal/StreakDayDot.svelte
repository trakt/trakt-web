<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import Tooltip from "$lib/components/tooltip/Tooltip.svelte";
  import { getIntlLocale, languageTag } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import type { StreakDayDotProps } from "./StreakDayDotProps.ts";

  const {
    day,
    isPerfectWeek,
    isPunched,
    isInteractive,
    onOpen,
  }: StreakDayDotProps = $props();

  const isDone = $derived(day.count > 0);
  const isPending = $derived(day.isToday && !isDone);

  const state = $derived.by(() => {
    if (isPerfectWeek) return "perfect";
    if (isDone) return "done";
    if (isPending) return "pending";
    if (day.isFuture) return "future";
    return "missed";
  });

  const intlLocale = $derived(getIntlLocale(languageTag()));
  const letter = $derived(
    new Intl.DateTimeFormat(intlLocale, { weekday: "narrow" }).format(day.date),
  );
  const shortName = $derived(
    new Intl.DateTimeFormat(intlLocale, { weekday: "short" }).format(day.date),
  );
  const dayName = $derived(
    day.isToday
      ? m.text_stats_today()
      : new Intl.DateTimeFormat(intlLocale, { weekday: "long" }).format(
          day.date,
        ),
  );

  const headline = $derived.by(() => {
    if (isDone) {
      return m.text_streak_watched_count({ count: String(day.count) });
    }
    if (isPending) return m.text_streak_tip_nothing_yet();
    if (day.isFuture) return m.text_streak_tip_not_yet();
    return m.text_streak_tip_missed();
  });
  const detail = $derived(
    isDone ? `${dayName} · ${m.text_streak_tip_open_history()}` : dayName,
  );
  const label = $derived(`${dayName} · ${headline}`);
  const href = $derived(UrlBuilder.history.day(day.date));
</script>

{#snippet face()}
  <span class="dot-face">
    <span class="dot-letter">{letter}</span>
    <span class="dot-name">{shortName}</span>
  </span>
{/snippet}

{#snippet tip()}
  <span class="dot-tip">
    <span class="dot-tip-headline">{headline}</span>
    <span class="dot-tip-detail">{detail}</span>
  </span>
{/snippet}

<div
  class="trakt-streak-day-dot"
  data-state={state}
  class:is-punching={isPunched && day.isToday}
>
  {#if !isInteractive}
    <span role="img" aria-label={label}>
      {@render face()}
    </span>
  {:else if isDone}
    <Tooltip content={tip} variant="compact">
      <Link {href} {label} color="inherit" onclick={onOpen}>
        {@render face()}
      </Link>
    </Tooltip>
  {:else}
    <Tooltip content={tip} variant="compact">
      <span role="img" aria-label={label}>
        {@render face()}
      </span>
    </Tooltip>
  {/if}
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-streak-day-dot {
    --dot-width: var(--ni-64);
    --dot-height: var(--ni-36);
    --dot-hover-scale: 1.06;
    --dot-punch-from: 0.92;
    --dot-punch-peak: 1.1;

    flex: 0 1 var(--dot-width);
    min-width: 0;
    height: var(--dot-height);

    :global(.trakt-link),
    :global(.trakt-tooltip-trigger) {
      display: block;
      width: 100%;
      text-decoration: none;
      color: inherit;
      border-radius: var(--border-radius-pill);
    }

    @container streak-card (max-width: 759px) {
      --dot-height: var(--ni-20);
      --dot-hover-scale: 1.12;
      --dot-punch-from: 0.6;
      --dot-punch-peak: 1.3;

      flex: none;
      width: var(--ni-20);
    }
  }

  .dot-face {
    box-sizing: border-box;
    width: 100%;
    height: var(--dot-height);

    display: flex;
    align-items: center;
    justify-content: center;

    border-radius: var(--border-radius-pill);
    box-shadow: inset 0 0 0 var(--ni-1) var(--color-streak-dot-ring);

    font-size: var(--font-size-text-small);
    line-height: 1;
    font-weight: 800;
    color: var(--color-text-secondary);

    transition:
      transform 260ms cubic-bezier(0.34, 1.6, 0.5, 1),
      background-color calc(2 * var(--transition-increment)) ease,
      box-shadow calc(2 * var(--transition-increment)) ease;

    @container streak-card (max-width: 759px) {
      font-size: var(--font-size-tag);
    }
  }

  .dot-letter {
    display: none;

    @container streak-card (max-width: 759px) {
      display: block;
    }
  }

  .dot-name {
    letter-spacing: var(--tracking-label);
    margin-inline-end: calc(-1 * var(--tracking-label));
    text-transform: uppercase;

    @container streak-card (max-width: 759px) {
      display: none;
    }
  }

  .trakt-streak-day-dot[data-state="done"] .dot-face {
    background-color: var(--color-streak-dot-done);
    box-shadow: none;
    color: var(--color-streak-dot-done-ink);
  }

  .trakt-streak-day-dot[data-state="perfect"] .dot-face {
    background-color: var(--color-streak-dot-perfect);
    box-shadow: none;
    color: var(--color-streak-dot-perfect-ink);
  }

  .trakt-streak-day-dot[data-state="pending"] .dot-face {
    box-shadow: none;
    border: calc(1.5 * var(--ni-1)) dashed var(--color-streak-dot-pending-ring);
    color: var(--color-text-primary);
  }

  .trakt-streak-day-dot[data-state="future"] .dot-face {
    box-shadow: inset 0 0 0 var(--ni-1) var(--color-streak-dot-ring-future);
    color: var(--color-streak-ink-muted);
  }

  @include for-mouse {
    .trakt-streak-day-dot :global(.trakt-link:hover .dot-face) {
      transform: scale(var(--dot-hover-scale));
    }
  }

  .trakt-streak-day-dot :global(.trakt-link:focus-visible .dot-face) {
    transform: scale(var(--dot-hover-scale));
    box-shadow: 0 0 0 var(--ni-2) var(--color-streak-dot-pending-ring);
  }

  .trakt-streak-day-dot.is-punching .dot-face {
    animation: streak-dot-punch 420ms cubic-bezier(0.3, 1.4, 0.5, 1);
  }

  .dot-tip {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--ni-2);

    line-height: var(--ni-14);
  }

  .dot-tip-headline {
    font-weight: 700;
  }

  .dot-tip-detail {
    opacity: 0.7;
  }

  @keyframes streak-dot-punch {
    0% {
      transform: scale(var(--dot-punch-from));
    }
    55% {
      transform: scale(var(--dot-punch-peak));
    }
    100% {
      transform: scale(1);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .dot-face {
      transition: none;
    }

    .trakt-streak-day-dot.is-punching .dot-face {
      animation: none;
    }
  }
</style>
