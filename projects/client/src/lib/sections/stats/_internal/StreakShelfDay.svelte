<script lang="ts">
  import PlusIcon from "$lib/components/icons/PlusIcon.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import Tooltip from "$lib/components/tooltip/Tooltip.svelte";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import { getIntlLocale, languageTag } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import type { StreakShelfDayProps } from "./StreakShelfDayProps.ts";

  const {
    day,
    isPerfectWeek,
    isCompact,
    isInteractive,
    isSelected,
    onSelect,
    onOpenDay,
    onOpenItem,
  }: StreakShelfDayProps = $props();

  const MAX_STACK = 3;
  const FAN_X = ["0px", "calc(-1 * var(--ni-22))", "var(--ni-22)"];

  const stack = $derived(day.items.slice(0, MAX_STACK));
  const isPending = $derived(day.isToday && !day.isDone);
  const hasLinks = $derived(isInteractive && !isCompact);

  const state = $derived.by(() => {
    if (day.isDone) return "done";
    if (isPending) return "pending";
    if (day.isFuture) return "future";
    return "missed";
  });

  const intlLocale = $derived(getIntlLocale(languageTag()));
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
  const label = $derived(day.isToday ? m.text_stats_today() : shortName);

  const watchedText = $derived(
    m.text_streak_watched_count({ count: String(day.count) }),
  );
  const titles = $derived(
    new Intl.ListFormat(intlLocale, { style: "short", type: "unit" }).format(
      day.items.map((item) => item.title),
    ),
  );
  const dayLabel = $derived.by(() => {
    if (day.isDone) return `${dayName} · ${watchedText}`;
    if (isPending) return `${dayName} · ${m.text_streak_tip_nothing_yet()}`;
    return dayName;
  });

  const dayHref = $derived(UrlBuilder.history.day(day.date));
  const openHistory = m.text_streak_tip_open_history();
</script>

{#snippet poster(item: { poster: string; title: string })}
  <CrossOriginImage src={item.poster} alt={item.title} animate={false} />
{/snippet}

{#snippet cards()}
  {#each stack as item, index (item.key)}
    <span
      class="shelf-card"
      class:is-top={index === 0}
      data-position={index}
      style:--j={index}
      style:--fan-x={FAN_X.at(index) ?? "0px"}
    >
      {#if hasLinks}
        <Link
          href={item.href}
          label={`${item.title} · ${openHistory}`}
          color="inherit"
          onclick={onOpenItem}
        >
          {@render poster(item)}
        </Link>
      {:else}
        {@render poster(item)}
      {/if}
    </span>
  {/each}
  {#if day.count > 1}
    <span class="shelf-badge">{day.count}</span>
  {/if}
{/snippet}

{#snippet tip()}
  <span class="shelf-tip">
    <span class="shelf-tip-headline">{watchedText}</span>
    <span class="shelf-tip-detail">{titles}</span>
  </span>
{/snippet}

<div
  class="trakt-streak-shelf-day"
  data-state={state}
  class:is-single={stack.length === 1}
  class:is-selected={isSelected}
  class:is-perfect={isPerfectWeek}
  class:is-interactive={hasLinks}
>
  {#if !day.isDone}
    <span class="shelf-slot" role="img" aria-label={dayLabel}>
      {#if isPending}
        <PlusIcon />
      {/if}
    </span>
    <span class="shelf-label" class:is-today={day.isToday}>{label}</span>
  {:else if !hasLinks}
    <button
      type="button"
      class="shelf-day-button"
      aria-pressed={isSelected}
      aria-label={dayLabel}
      disabled={!isInteractive}
      onclick={onSelect}
    >
      <span class="shelf-stack">{@render cards()}</span>
      <span class="shelf-label" class:is-today={day.isToday}>{label}</span>
    </button>
  {:else}
    <Tooltip content={tip} variant="compact">
      <span class="shelf-stack">{@render cards()}</span>
    </Tooltip>
    <Link href={dayHref} label={dayLabel} color="inherit" onclick={onOpenDay}>
      <span class="shelf-label" class:is-today={day.isToday}>{label}</span>
    </Link>
  {/if}
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-streak-shelf-day {
    --shelf-spring: cubic-bezier(0.34, 1.35, 0.5, 1);

    position: relative;
    z-index: 1;
    min-width: 0;

    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--ni-6);

    :global(.trakt-link) {
      text-decoration: none;
      color: inherit;
    }

    :global(.trakt-tooltip-trigger) {
      display: flex;
      justify-content: center;
      width: 100%;
    }
  }

  .shelf-day-button {
    all: unset;
    box-sizing: border-box;
    width: 100%;
    cursor: pointer;

    display: flex;
    flex-direction: column;
    align-items: center;
    gap: inherit;

    &:disabled {
      cursor: default;
    }

    &:focus-visible .shelf-stack {
      outline: var(--ni-2) solid var(--color-streak-dot-pending-ring);
      outline-offset: var(--ni-2);
    }
  }

  .shelf-stack,
  .shelf-slot {
    position: relative;
    box-sizing: border-box;
    width: min(var(--shelf-slot-width), 100%);
    aspect-ratio: 2 / 3;
    border-radius: var(--border-radius-s);
  }

  .shelf-slot {
    display: flex;
    align-items: center;
    justify-content: center;

    background-color: color-mix(
      in srgb,
      var(--color-foreground) 3%,
      transparent
    );
    box-shadow: inset 0 0 0 var(--ni-1)
      color-mix(in srgb, var(--color-foreground) 6%, transparent);

    :global(svg) {
      width: var(--ni-14);
      height: var(--ni-14);
      color: var(--purple-200);
    }
  }

  .trakt-streak-shelf-day[data-state="pending"] .shelf-slot {
    background-color: color-mix(in srgb, var(--purple-500) 16%, transparent);
    box-shadow: inset 0 0 0 calc(1.5 * var(--ni-1))
      color-mix(in srgb, var(--purple-400) 70%, transparent);
  }

  .shelf-card {
    position: absolute;
    inset: 0;
    z-index: calc(10 - var(--j));
    overflow: hidden;

    border-radius: inherit;
    background-color: color-mix(
      in srgb,
      var(--color-foreground) 8%,
      transparent
    );
    box-shadow:
      0 var(--ni-6) var(--ni-14)
        color-mix(in srgb, var(--color-shadow) 40%, transparent),
      inset 0 0 0 var(--ni-1)
        color-mix(in srgb, var(--color-foreground) 10%, transparent);

    transform-origin: 50% 100%;
    transform: translate(
        calc(var(--j) * 2 * var(--ni-1)),
        calc(var(--j) * -2 * var(--ni-1))
      )
      rotate(calc(var(--j) * 2deg));

    transition:
      transform 420ms var(--shelf-spring),
      box-shadow 300ms ease;

    &::after {
      content: "";
      position: absolute;
      inset: 0;
      pointer-events: none;
      background-color: var(--color-background);
      opacity: var(--card-dim, 0);
      transition: opacity 300ms ease;
    }

    &:not(.is-top) {
      --card-dim: 0.4;
    }

    :global(.trakt-link) {
      display: block;
      width: 100%;
      height: 100%;
      border-radius: inherit;
    }

    :global(img) {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .is-perfect .shelf-card.is-top {
    outline: var(--ni-2) solid var(--shade-10);

    @container streak-card (max-width: 849px) {
      outline-width: calc(1.5 * var(--ni-1));
    }
  }

  .is-selected .shelf-card.is-top {
    outline: var(--ni-2) solid var(--purple-300);
  }

  .shelf-badge {
    position: absolute;
    inset-inline-end: var(--ni-3);
    bottom: var(--ni-3);
    z-index: 40;
    pointer-events: none;
    box-sizing: border-box;
    min-width: var(--ni-16);
    height: var(--ni-16);
    padding-inline: var(--ni-4);

    display: flex;
    align-items: center;
    justify-content: center;

    border-radius: var(--border-radius-pill);
    background-color: var(--color-foreground);
    box-shadow: 0 var(--ni-2) var(--ni-6)
      color-mix(in srgb, var(--color-shadow) 45%, transparent);

    font-size: var(--font-size-tag);
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: var(--color-background);

    transition: transform 420ms var(--shelf-spring);
  }

  .shelf-label {
    @include caption;
    white-space: nowrap;
    color: var(--color-streak-ink-muted);

    @container streak-card (max-width: 849px) {
      text-transform: none;

      &.is-today {
        text-transform: uppercase;
      }
    }
  }

  .trakt-streak-shelf-day[data-state="done"] .shelf-label {
    color: var(--color-text-secondary);
  }

  .trakt-streak-shelf-day[data-state="pending"] .shelf-label,
  .is-selected .shelf-label {
    color: var(--color-text-primary);
  }

  .trakt-streak-shelf-day :global(.trakt-link:focus-visible .shelf-label) {
    text-decoration: underline;
  }

  @include for-mouse {
    .is-interactive:hover,
    .is-interactive:focus-within {
      z-index: 5;

      .shelf-card {
        --card-dim: 0;

        box-shadow:
          0 var(--ni-14) var(--ni-28)
            color-mix(in srgb, var(--color-shadow) 55%, transparent),
          inset 0 0 0 var(--ni-1)
            color-mix(in srgb, var(--color-foreground) 10%, transparent);
      }

      .shelf-card[data-position="0"] {
        transform: translateY(calc(-1 * var(--ni-6))) scale(1.05);
      }

      .shelf-card[data-position="1"] {
        transform: translate(calc(-1 * var(--ni-22)), calc(-1 * var(--ni-2)))
          rotate(-13deg);
      }

      .shelf-card[data-position="2"] {
        transform: translate(var(--ni-22), calc(-1 * var(--ni-2))) rotate(13deg);
      }

      .shelf-badge {
        transform: translate(var(--ni-1), calc(-1 * var(--ni-10)));
      }
    }

    .is-interactive.is-single:hover .shelf-card[data-position="0"],
    .is-interactive.is-single:focus-within .shelf-card[data-position="0"] {
      transform: translateY(calc(-1 * var(--ni-3))) scale(1.02);
    }

    .is-interactive:hover .shelf-card:hover,
    .is-interactive:focus-within .shelf-card:focus-within,
    .is-interactive.is-single:hover .shelf-card:hover,
    .is-interactive.is-single:focus-within .shelf-card:focus-within {
      z-index: 30;
      transform: translate(var(--fan-x), calc(-1 * var(--ni-14))) rotate(0deg)
        scale(1.1);
    }

    .is-interactive:has(.shelf-card:hover) .shelf-card:not(:hover),
    .is-interactive:has(.shelf-card:focus-within)
      .shelf-card:not(:focus-within) {
      --card-dim: 0.3;
    }
  }

  .shelf-tip {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--ni-2);

    max-width: var(--ni-220);
    line-height: var(--ni-14);
    text-align: center;
  }

  .shelf-tip-headline {
    font-weight: 700;
  }

  .shelf-tip-detail {
    opacity: 0.7;
  }

  @media (prefers-reduced-motion: reduce) {
    .shelf-card,
    .shelf-card::after,
    .shelf-badge {
      transition: none;
    }
  }
</style>
