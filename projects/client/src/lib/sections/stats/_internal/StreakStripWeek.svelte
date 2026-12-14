<script lang="ts">
  import CheckIcon from "$lib/components/icons/CheckIcon.svelte";
  import { getIntlLocale, languageTag } from "$lib/features/i18n/index.ts";
  import type { StreakWeek } from "./computeStreakWeek.ts";

  const {
    week,
    variant = "stacked",
  }: { week: StreakWeek; variant?: "stacked" | "inline" } = $props();

  const intlLocale = $derived(getIntlLocale(languageTag()));
  const toLetter = (date: Date) =>
    new Intl.DateTimeFormat(intlLocale, { weekday: "narrow" }).format(date);

  const toState = (day: (typeof week.days)[number]) => {
    if (day.isToday) return day.count > 0 ? "today-done" : "today";
    if (day.count > 0) return "done";
    return day.isFuture ? "future" : "missed";
  };
</script>

<div class="trakt-streak-strip-week" data-variant={variant} aria-hidden="true">
  {#each week.days as day (day.date.getTime())}
    <div class="strip-day" class:is-today={day.isToday}>
      {#if variant === "inline"}
        <span class="strip-day-dot" data-state={toState(day)}>
          {toLetter(day.date)}
        </span>
      {:else}
        <span class="strip-day-letter">{toLetter(day.date)}</span>
        <span class="strip-day-dot" data-state={toState(day)}>
          {#if day.count > 0}
            <CheckIcon />
          {/if}
        </span>
      {/if}
    </div>
  {/each}
</div>

<style lang="scss">
  .trakt-streak-strip-week {
    display: flex;
    justify-content: space-between;
    gap: var(--gap-micro);
  }

  .strip-day {
    flex: 1;
    min-width: 0;

    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--gap-xs);
  }

  .strip-day-letter {
    font-size: var(--font-size-tag);
    line-height: 1;
    font-weight: 800;
    color: var(--color-text-secondary);

    .is-today & {
      color: var(--color-text-primary);
    }
  }

  .strip-day-dot {
    --strip-dot-size: var(--ni-24);

    box-sizing: border-box;
    width: var(--strip-dot-size);
    height: var(--strip-dot-size);

    display: flex;
    align-items: center;
    justify-content: center;

    border-radius: 50%;
    background-color: color-mix(
      in srgb,
      var(--color-foreground) 8%,
      transparent
    );

    :global(svg) {
      width: var(--ni-10);
      height: var(--ni-10);
    }

    &[data-state="done"],
    &[data-state="today-done"] {
      background-color: var(--color-calendar-streak-indicator);
      color: var(--shade-950);
    }

    &[data-state="today"],
    &[data-state="today-done"] {
      box-shadow: inset 0 0 0 calc(1.5 * var(--ni-1))
        var(--color-calendar-streak-indicator);
    }

    &[data-state="today"] {
      background-color: transparent;
    }
  }

  .trakt-streak-strip-week[data-variant="inline"] {
    flex: 1;
    min-width: 0;
    max-width: calc(264 * var(--ni-1));
    margin-inline: auto;

    .strip-day-dot {
      width: min(var(--strip-dot-size), 100%);
      height: auto;
      aspect-ratio: 1;

      font-size: var(--font-size-tag);
      line-height: 1;
      font-weight: 800;
      color: var(--color-text-secondary);

      &[data-state="done"],
      &[data-state="today-done"] {
        color: var(--shade-950);
      }

      &[data-state="today"] {
        color: var(--color-text-primary);
      }
    }
  }
</style>
