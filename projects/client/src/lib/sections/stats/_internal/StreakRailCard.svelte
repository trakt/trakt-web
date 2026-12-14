<script lang="ts">
  import Card from "$lib/components/card/Card.svelte";
  import CardFooter from "$lib/components/card/CardFooter.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import { getIntlLocale, languageTag } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import { DAYS_IN_WEEK } from "$lib/utils/constants.ts";
  import { toGroupedNumber } from "$lib/utils/formatting/number/toGroupedNumber.ts";
  import StreakGlyphIcon from "./icons/StreakGlyphIcon.svelte";
  import StreakStripWeek from "./StreakStripWeek.svelte";
  import type { StreakRailCardProps } from "./StreakRailCardProps.ts";
  import { toStreakEndsIn } from "./toStreakEndsIn.ts";
  import { toStreakRailNote } from "./toStreakRailNote.ts";

  const {
    count,
    best,
    startDate,
    bestEndDate,
    week,
    now,
    upNext,
    watchedToday,
    isLinkDisabled,
    href,
    variant = "rail",
    hasCaption = false,
    isLive = false,
  }: StreakRailCardProps = $props();

  const intlLocale = $derived(getIntlLocale(languageTag()));
  const group = (value: number) => toGroupedNumber(value, languageTag());

  const size = $derived.by(() => {
    if (count >= 10_000) return "small";
    if (count >= 1000) return "medium";
    return "large";
  });

  const flame = $derived.by(() => {
    if (count === 0) return "idle";
    return count >= best ? "record" : "running";
  });

  const doneDays = $derived(week.days.filter((day) => day.count > 0).length);

  const timeLeft = $derived.by(() => {
    const { unit, value } = toStreakEndsIn(now);

    return new Intl.NumberFormat(intlLocale, {
      style: "unit",
      unit,
      unitDisplay: "narrow",
    }).format(value);
  });

  const toDate = (date: Date, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(intlLocale, options).format(date);

  const note = $derived(
    toStreakRailNote({
      count,
      best,
      startDate,
      bestEndDate,
      isTodayDone: week.isTodayDone,
      isLive,
    }),
  );

  const nextUp = $derived(
    upNext
      ? m.text_streak_rail_sub_up_next({ title: upNext })
      : m.text_streak_rail_sub_keep(),
  );

  const caption = $derived.by(() => {
    switch (note.type) {
      case "record-at-risk":
        return {
          title: m.text_streak_rail_title_record_at_risk({
            duration: timeLeft,
          }),
          subtitle: nextUp,
        };
      case "live":
        return {
          title: m.text_history_streak_live_note(),
          subtitle: nextUp,
        };
      case "at-risk":
        return {
          title: m.text_streak_rail_title_at_risk({ duration: timeLeft }),
          subtitle: nextUp,
        };
      case "milestone":
        return {
          title:
            note.days === 1
              ? m.text_streak_rail_title_milestone_single({
                  milestone: group(note.milestone),
                })
              : m.text_streak_rail_title_milestone_count({
                  count: group(note.days),
                  milestone: group(note.milestone),
                }),
          subtitle: watchedToday
            ? m.text_streak_rail_sub_today({ title: watchedToday })
            : m.text_streak_short_kept(),
        };
      case "near-best":
        return {
          title:
            note.days === 1
              ? m.text_streak_rail_title_near_best_single()
              : m.text_streak_rail_title_near_best_count({
                  count: group(note.days),
                }),
          subtitle: note.bestEndDate
            ? m.text_streak_rail_sub_best_was({
                count: group(note.best),
                month: toDate(note.bestEndDate, { month: "long" }),
              })
            : m.text_streak_short_kept(),
        };
      case "record":
        return {
          title: m.text_streak_rail_title_record(),
          subtitle: note.startDate
            ? m.text_streak_rail_sub_since({
                date: toDate(note.startDate, {
                  month: "short",
                  day: "numeric",
                }),
              })
            : m.text_streak_short_kept(),
        };
      case "kept":
        return {
          title: m.text_streak_rail_title_kept(),
          subtitle: watchedToday ?? m.text_streak_short_kept(),
        };
      case "idle":
        return {
          title: m.text_streak_shelf_title_empty(),
          subtitle: (() => {
            if (note.best === 0) return m.text_streak_rail_sub_idle();
            if (note.best === 1)
              return m.text_streak_rail_sub_idle_best_single();
            return m.text_streak_rail_sub_idle_best_count({
              count: group(note.best),
            });
          })(),
        };
    }
  });

  const label = $derived(
    m.link_label_streak_rail({
      streak:
        count === 1
          ? m.text_streak_day_single()
          : m.text_streak_days_count({ count: group(count) }),
      status: `${caption.title}. ${caption.subtitle}`,
      count: doneDays,
      total: DAYS_IN_WEEK,
    }),
  );

  const toDotState = (day: (typeof week.days)[number]) => {
    if (day.count > 0) return "done";
    if (day.isToday) return "today";
    return day.isFuture ? "future" : "missed";
  };
</script>

{#if variant === "bar"}
  <div class="trakt-streak-rail-card" data-variant="bar" data-flame={flame}>
    <Link
      {href}
      {label}
      noscroll
      replacestate
      disabled={isLinkDisabled}
      color="inherit"
    >
      <div class="streak-bar">
        <div class="streak-bar-lead" aria-hidden="true">
          <span class="streak-strip-flame">
            <StreakGlyphIcon />
          </span>
          <span class="streak-strip-count">{group(count)}</span>
        </div>

        <StreakStripWeek {week} variant="inline" />

        {#if best > 0}
          <span class="streak-strip-best" aria-hidden="true">
            {m.text_history_streak_best({ count: group(best) })}
          </span>
        {/if}
      </div>
    </Link>
  </div>
{:else if variant === "strip"}
  <div class="trakt-streak-rail-card" data-variant="strip" data-flame={flame}>
    <Link
      {href}
      {label}
      noscroll
      replacestate
      disabled={isLinkDisabled}
      color="inherit"
    >
      <div class="streak-strip">
        <div class="streak-strip-head" aria-hidden="true">
          <span class="streak-strip-flame">
            <StreakGlyphIcon />
          </span>
          <span class="streak-strip-count">{group(count)}</span>
          <span class="streak-strip-unit">{m.text_history_streak_unit()}</span>
          {#if best > 0}
            <span class="streak-strip-best">
              {m.text_history_streak_best({ count: group(best) })}
            </span>
          {/if}
        </div>

        <StreakStripWeek {week} />

        {#if hasCaption}
          <p class="streak-strip-caption secondary" aria-hidden="true">
            {caption.title}
          </p>
        {/if}
      </div>
    </Link>
  </div>
{:else}
  <div class="trakt-streak-rail-card" data-flame={flame}>
    <Card
      variant="transparent"
      --width-card="var(--width-landscape-card)"
      --height-card="var(--height-landscape-card)"
      --height-card-cover="var(--height-landscape-card-cover)"
    >
      <Link
        {href}
        {label}
        noscroll
        replacestate
        disabled={isLinkDisabled}
        color="inherit"
      >
        <div class="streak-rail-cover" aria-hidden="true">
          <div class="streak-rail-lead">
            <span class="streak-rail-flame">
              <StreakGlyphIcon />
            </span>
            <span class="streak-rail-count" data-size={size}>{group(count)}</span>
          </div>

          <div class="streak-rail-dots">
            {#each week.days as day (day.date.getTime())}
              <span
                class="streak-rail-dot"
                class:is-today={day.isToday}
                data-state={toDotState(day)}
              ></span>
            {/each}
          </div>
        </div>

        <CardFooter>
          <p class="trakt-card-title ellipsis">{caption.title}</p>
          <p class="trakt-card-subtitle ellipsis">{caption.subtitle}</p>
        </CardFooter>
      </Link>
    </Card>
  </div>
{/if}

<style lang="scss">
  .trakt-streak-rail-card {
    :global(.trakt-link) {
      display: block;
      border-radius: var(--border-radius-m);
      text-decoration: none;
      color: inherit;
    }

    :global(.trakt-link:focus-visible) {
      outline: var(--ni-2) solid var(--purple-300);
      outline-offset: calc(3 * var(--ni-1));
    }
  }

  .streak-rail-cover {
    box-sizing: border-box;
    height: var(--height-landscape-card-cover);

    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--ni-12);

    border-radius: var(--border-radius-m);
    background:
      linear-gradient(
        180deg,
        color-mix(in srgb, var(--color-foreground) 3.5%, transparent),
        transparent 60%
      ),
      var(--color-card-background);
    box-shadow: inset 0 0 0 var(--ni-1)
      color-mix(in srgb, var(--color-foreground) 8%, transparent);
  }

  .streak-rail-lead {
    display: flex;
    align-items: center;
    gap: calc(8 * var(--ni-1));
  }

  .streak-rail-flame {
    --streak-glyph-fill: color-mix(in srgb, var(--purple-400) 45%, transparent);

    display: flex;
    color: var(--purple-300);
    filter: drop-shadow(
      0 0 var(--ni-10) color-mix(in srgb, var(--purple-400) 55%, transparent)
    );
  }

  .trakt-streak-rail-card[data-flame="record"] .streak-rail-flame {
    --streak-glyph-fill: currentColor;

    color: var(--color-text-primary);
    filter: drop-shadow(
      0 0 calc(8 * var(--ni-1))
        color-mix(in srgb, var(--purple-400) 80%, transparent)
    );
  }

  .trakt-streak-rail-card[data-flame="idle"] .streak-rail-flame {
    --streak-glyph-fill: none;

    color: var(--shade-500);
    filter: none;
  }

  .streak-rail-lead .streak-rail-count {
    font-size: var(--ni-40);
    line-height: 1;
    font-weight: 800;
    letter-spacing: -0.03em;
    font-variant-numeric: tabular-nums;
    color: var(--color-text-primary);

    &[data-size="medium"] {
      font-size: var(--ni-36);
    }

    &[data-size="small"] {
      font-size: var(--ni-32);
    }
  }

  .trakt-streak-rail-card[data-flame="idle"] .streak-rail-count {
    color: var(--shade-500);
  }

  .streak-rail-dots {
    display: flex;
    gap: calc(6 * var(--ni-1));
  }

  .streak-rail-dots .streak-rail-dot {
    box-sizing: border-box;
    width: calc(8 * var(--ni-1));
    height: calc(8 * var(--ni-1));
    border-radius: 50%;
    background: color-mix(in srgb, var(--color-foreground) 8%, transparent);

    &[data-state="done"] {
      background: var(--purple-400);
    }

    &[data-state="done"].is-today {
      outline: calc(1.5 * var(--ni-1)) solid var(--color-text-primary);
      outline-offset: var(--ni-2);
    }

    &[data-state="today"] {
      background: transparent;
      box-shadow: inset 0 0 0 calc(1.5 * var(--ni-1)) var(--purple-300);
    }

    &[data-state="future"] {
      background: transparent;
      box-shadow: inset 0 0 0 var(--ni-1)
        color-mix(in srgb, var(--color-foreground) 18%, transparent);
    }
  }

  .trakt-streak-rail-card[data-variant="strip"] {
    height: 100%;

    :global(.trakt-link) {
      height: 100%;
    }
  }

  .streak-strip {
    box-sizing: border-box;
    height: 100%;

    display: flex;
    flex-direction: column;
    gap: var(--gap-s);

    padding: var(--ni-12) var(--gap-m) var(--gap-m);
    border-radius: var(--border-radius-xl);
    background-color: var(--color-segmented-track-background);
    box-shadow: inset 0 0 0 var(--border-thickness-xxs)
      var(--color-segmented-track-border);
  }

  .streak-strip-head {
    display: flex;
    align-items: center;
    gap: var(--gap-xs);
  }

  .streak-strip-flame {
    --streak-glyph-fill: color-mix(
      in srgb,
      var(--color-calendar-streak-indicator) 45%,
      transparent
    );

    display: flex;
    color: var(--color-calendar-streak-indicator);
    filter: drop-shadow(
      0 0 var(--ni-10)
        color-mix(
          in srgb,
          var(--color-calendar-streak-indicator) 55%,
          transparent
        )
    );

    :global(svg) {
      width: var(--ni-32);
      height: var(--ni-32);
    }
  }

  .trakt-streak-rail-card[data-flame="idle"] .streak-strip-flame {
    --streak-glyph-fill: none;

    color: var(--shade-500);
    filter: none;
  }

  .streak-strip-count {
    font-size: var(--ni-40);
    line-height: 1;
    font-weight: 800;
    letter-spacing: -0.03em;
    font-variant-numeric: tabular-nums;
    color: var(--color-text-primary);
  }

  .streak-strip-unit {
    align-self: flex-end;
    padding-block-end: var(--ni-4);

    font-size: var(--font-size-text);
    color: var(--color-text-secondary);
  }

  .streak-strip-best {
    margin-inline-start: auto;
    padding: var(--ni-6) var(--ni-12);
    border-radius: var(--border-radius-pill);

    font-size: var(--font-size-text-small);
    font-weight: 700;
    white-space: nowrap;
    color: var(--color-text-secondary);
    background-color: color-mix(
      in srgb,
      var(--color-foreground) 8%,
      transparent
    );
  }

  .streak-strip .streak-strip-caption {
    margin: 0;
    font-size: var(--font-size-text);
    color: var(--color-text-secondary);
  }

  .trakt-streak-rail-card[data-variant="bar"] :global(.trakt-link) {
    border-radius: var(--border-radius-pill);
  }

  .streak-bar {
    --streak-bar-height: var(--ni-36);
    --streak-bar-inset: calc(6 * var(--ni-1));

    box-sizing: border-box;
    height: var(--streak-bar-height);

    display: flex;
    align-items: center;
    gap: var(--gap-s);

    padding-inline: var(--ni-12) var(--streak-bar-inset);
    border-radius: var(--border-radius-pill);
    background-color: var(--color-segmented-track-background);
    box-shadow: inset 0 0 0 var(--border-thickness-xxs)
      var(--color-segmented-track-border);
  }

  .streak-bar-lead {
    flex-shrink: 0;

    display: flex;
    align-items: center;
    gap: var(--gap-xxs);

    .streak-strip-flame {
      filter: drop-shadow(
        0 0 var(--ni-6)
          color-mix(
            in srgb,
            var(--color-calendar-streak-indicator) 55%,
            transparent
          )
      );

      :global(svg) {
        width: var(--ni-20);
        height: var(--ni-20);
      }
    }

    .streak-strip-count {
      font-size: var(--ni-20);
    }
  }

  .streak-bar .streak-strip-best {
    flex-shrink: 0;
    padding: 0 var(--ni-10);
    line-height: var(--ni-24);
  }
</style>
