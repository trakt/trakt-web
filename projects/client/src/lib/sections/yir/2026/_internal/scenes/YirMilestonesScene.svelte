<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import * as m from "$lib/features/i18n/messages";
  import { languageTag } from "$lib/features/i18n";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import type { MediaEntry } from "$lib/requests/models/MediaEntry";
  import { toPluralMessage } from "$lib/utils/formatting/string/toPluralMessage.ts";
  import { formatNumber } from "$lib/utils/format/formatNumber";
  import { toHumanShortDate } from "$lib/utils/formatting/date/toHumanShortDate";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import type { YirMilestone } from "../extended/YirMilestone";
  import type { YirMilestoneProgress } from "../extended/YirMilestoneProgress";
  import { yirDayOfYear } from "../extended/yirDayOfYear";
  import { yirMilestoneRef } from "../extended/yirMilestoneRef";
  import { yirTitleKey } from "../extended/yirTitleKey";
  import YirScene from "./YirScene.svelte";

  const CLOSE_PIN_SHARE = 0.07;
  const END_LABEL_SHARE = 0.88;

  const {
    id,
    index,
    milestones,
    progress,
    titles,
  }: {
    id: string;
    index: number;
    milestones: ReadonlyArray<YirMilestone>;
    progress: YirMilestoneProgress;
    titles: ReadonlyMap<string, MediaEntry>;
  } = $props();

  const entryOf = (milestone: YirMilestone) =>
    titles.get(yirTitleKey(yirMilestoneRef(milestone)));

  const rows = $derived(
    milestones.map((milestone) => ({ milestone, entry: entryOf(milestone) })),
  );

  const hero = $derived(
    milestones.reduce<YirMilestone | undefined>(
      (biggest, milestone) =>
        !biggest || milestone.ordinal > biggest.ordinal ? milestone : biggest,
      undefined,
    ),
  );
  const heroEntry = $derived(hero ? entryOf(hero) : undefined);
  const earlier = $derived(
    rows.filter(({ milestone }) => milestone.ordinal !== hero?.ordinal),
  );

  const year = $derived(hero?.watchedAt.getFullYear() ?? 0);
  const daysInYear = $derived(
    Math.round(
      (new Date(year + 1, 0, 1).getTime() - new Date(year, 0, 1).getTime()) /
        86_400_000,
    ),
  );
  const share = (day: number) => (day - 1) / daysInYear;

  const months = $derived(
    Array.from({ length: 12 }, (_, month) => ({
      month,
      label: new Intl.DateTimeFormat(languageTag(), { month: "short" }).format(
        new Date(year, month, 1),
      ),
      position: share(
        Math.round(
          (new Date(year, month, 1).getTime() - new Date(year, 0, 1).getTime()) /
            86_400_000,
        ) + 1,
      ),
    })),
  );

  type Marker = {
    key: string;
    kind: "milestone" | "now" | "next";
    day: number;
    label: string;
    isHero: boolean;
  };

  const nowMarker = $derived<Marker[]>(
    progress.isYearOver
      ? []
      : [
          {
            key: "now",
            kind: "now",
            day: progress.dayOfYear,
            label: m.yir_2026_scene_milestones_today({
              count: formatNumber(progress.count),
            }),
            isHero: false,
          },
        ],
  );

  const nextMarker = $derived<Marker[]>(
    progress.pace?.kind === "on-track" && progress.next !== null
      ? [
          {
            key: "next",
            kind: "next",
            day: yirDayOfYear(progress.pace.date),
            label: formatNumber(progress.next),
            isHero: false,
          },
        ]
      : [],
  );

  const pins = $derived(
    [
      ...milestones.map(
        (milestone): Marker => ({
          key: `milestone-${milestone.ordinal}`,
          kind: "milestone",
          day: milestone.dayOfYear,
          label: formatNumber(milestone.ordinal),
          isHero: milestone.ordinal === hero?.ordinal,
        }),
      ),
      ...nowMarker,
      ...nextMarker,
    ]
      .toSorted((a, b) => a.day - b.day)
      .reduce<ReadonlyArray<{ marker: Marker; below: boolean }>>(
        (placed, marker) => {
          const previous = placed.at(-1);
          const isClose =
            previous !== undefined &&
            share(marker.day) - share(previous.marker.day) < CLOSE_PIN_SHARE;
          return [...placed, { marker, below: isClose && !previous.below }];
        },
        [],
      ),
  );

  const NOW_LABEL_END_SHARE = 0.9;

  const meter = $derived(
    progress.next === null
      ? null
      : {
          banked: (progress.previous ?? 0) / progress.next,
          now: progress.count / progress.next,
        },
  );

  const since = $derived(
    progress.previous === null
      ? undefined
      : m.yir_2026_scene_milestones_since({
          count: formatNumber(progress.count - progress.previous),
          milestone: formatNumber(progress.previous),
        }),
  );

  const standing = $derived.by(() => {
    if (progress.next === null) return m.yir_2026_scene_milestones_cleared();
    const left = {
      count: formatNumber(progress.next - progress.count),
      target: formatNumber(progress.next),
    };
    return progress.isYearOver
      ? m.yir_2026_scene_milestones_short(left)
      : m.yir_2026_scene_milestones_to_go(left);
  });

  const paceLine = $derived.by(() => {
    const { pace } = progress;
    if (!pace) return undefined;
    if (pace.kind === "on-track") {
      return m.yir_2026_scene_milestones_pace_date({
        date: toHumanShortDate(pace.date, languageTag()),
      });
    }
    const values = {
      count: formatNumber(pace.count),
      date: toHumanShortDate(new Date(year, 11, 31), languageTag()),
    };
    return pace.kind === "per-day"
      ? m.yir_2026_scene_milestones_pace_day(values)
      : m.yir_2026_scene_milestones_pace_week(values);
  });

  const title = $derived(
    hero
      ? m.yir_2026_scene_milestones_title({
          count: formatNumber(hero.ordinal),
          date: toHumanShortDate(hero.watchedAt, languageTag()).replaceAll(
            " ",
            "\u00a0",
          ),
        })
      : "",
  );

  const lead = $derived.by(() => {
    if (!hero || !heroEntry) return undefined;
    const days = `${formatNumber(hero.dayOfYear)} ${toPluralMessage(
      hero.dayOfYear,
      m.yir_2026_report_fastest_day,
      m.yir_2026_report_fastest_days,
    )}`;
    return m.yir_2026_scene_milestones_lead({
      count: formatNumber(hero.ordinal),
      title: heroEntry.title,
      days,
    });
  });
</script>

{#snippet stop(milestone: YirMilestone, entry: MediaEntry | undefined)}
  <span class="yir-stop-ordinal">
    {m.yir_2026_report_milestones_ordinal({
      number: formatNumber(milestone.ordinal),
    })}
  </span>
  <span class="yir-stop-date">
    {toHumanShortDate(milestone.watchedAt, languageTag())}
  </span>
  {#if entry}
    <Link
      href={UrlBuilder.media(entry.type, entry.slug)}
      label={entry.title}
      color="inherit"
    >
      <span class="yir-stop-poster">
        <CrossOriginImage src={entry.poster.url.medium} alt="" />
      </span>
    </Link>
    <span class="yir-stop-copy">
      <span class="yir-stop-title">{entry.title}</span>
      {#if milestone.season !== undefined}
        <span class="yir-stop-season">
          {m.yir_2026_report_milestones_season({
            number: formatNumber(milestone.season),
          })}
        </span>
      {/if}
    </span>
  {/if}
{/snippet}

{#if hero}
  <YirScene
    {id}
    {index}
    kicker={m.yir_2026_report_milestones_kicker()}
    {title}
    {lead}
  >
    {#snippet children(isInView)}
      <div class="yir-milestones" class:is-active={isInView}>
        <div class="yir-year-track" aria-hidden="true">
          <div class="yir-track-line">
            <span
              class="yir-track-fill"
              style:--fill={share(progress.dayOfYear)}
            ></span>
            {#each months as { month, position } (month)}
              <span
                class="yir-track-tick"
                style:inset-inline-start="{position * 100}%"
              ></span>
            {/each}
            {#each pins as { marker, below }, position (marker.key)}
              <span
                class="yir-track-pin"
                class:is-hero={marker.isHero}
                class:is-now={marker.kind === "now"}
                class:is-next={marker.kind === "next"}
                class:is-below={below}
                class:is-end={share(marker.day) > END_LABEL_SHARE}
                style:inset-inline-start="{share(marker.day) * 100}%"
                style:--d="calc(var(--yir-beat) * ({position} * 2 + 6))"
              >
                <span class="yir-track-dot"></span>
                <span class="yir-track-number">{marker.label}</span>
              </span>
            {/each}
          </div>
          <div class="yir-track-months">
            {#each months as { month, label, position } (month)}
              <span
                class="yir-track-month"
                class:is-minor={month % 3 !== 0}
                style:inset-inline-start="{position * 100}%"
              >
                {label}
              </span>
            {/each}
          </div>
        </div>

        <div class="yir-now" data-reveal style:--d="calc(var(--yir-beat) * 2)">
          <div class="yir-now-count">
            <span class="yir-now-label">
              {progress.isYearOver
                ? m.yir_2026_scene_milestones_final()
                : m.yir_2026_scene_milestones_now()}
            </span>
            <span class="yir-now-number">
              {formatNumber(progress.count)}
              <span class="yir-now-unit">
                {toPluralMessage(progress.count, m.yir_unit_play, m.yir_unit_plays)}
              </span>
            </span>
          </div>
          <div class="yir-now-next">
            {#if meter && progress.next !== null}
              <div
                class="yir-now-meter"
                style:--banked={meter.banked}
                style:--now={meter.now}
                aria-hidden="true"
              >
                <div class="yir-now-labels">
                  <span
                    class="yir-now-count-label"
                    class:is-end={meter.now > NOW_LABEL_END_SHARE}
                  >
                    {formatNumber(progress.count)}
                  </span>
                </div>
                <div class="yir-now-bar">
                  <span class="yir-now-banked"></span>
                  <span class="yir-now-delta"></span>
                  <span class="yir-now-knob"></span>
                </div>
                <div class="yir-now-labels">
                  {#if progress.previous !== null}
                    <span class="yir-now-mark">
                      {formatNumber(progress.previous)}
                    </span>
                  {/if}
                  <span class="yir-now-mark is-target">
                    {formatNumber(progress.next)}
                  </span>
                </div>
              </div>
            {/if}
            <ul class="yir-now-legend">
              {#if since && progress.next !== null}
                <li class="is-since">{since}</li>
              {/if}
              <li class:is-left={progress.next !== null}>{standing}</li>
            </ul>
            {#if paceLine}
              <p class="yir-now-pace">{paceLine}</p>
            {/if}
          </div>
        </div>

        <div class="yir-stops">
          <div
            class="yir-stop is-hero"
            class:has-entry={heroEntry !== undefined}
            data-reveal
            style:--d="calc(var(--yir-beat) * 3)"
          >
            {@render stop(hero, heroEntry)}
          </div>

          {#if earlier.length > 0}
            <ol class="yir-stops-earlier">
              {#each earlier as { milestone, entry }, position (milestone.ordinal)}
                <li
                  class="yir-stop"
                  class:has-entry={entry !== undefined}
                  data-reveal
                  style:--d="calc(var(--yir-beat) * ({position} * 1.2 + 4))"
                >
                  {@render stop(milestone, entry)}
                </li>
              {/each}
            </ol>
          {/if}
        </div>
      </div>
    {/snippet}
  </YirScene>
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  $page-mode: "(hover: hover) and (pointer: fine) and (min-width: 1024px) and (min-height: 600px)";

  .yir-milestones {
    display: flex;
    flex-direction: column;
    gap: var(--ni-32);
    min-width: 0;
    container-type: inline-size;
  }

  .yir-year-track {
    padding-inline: var(--ni-24);
  }

  .yir-track-line {
    position: relative;
    height: var(--ni-72);
    margin-block-end: var(--ni-4);

    &::before {
      content: "";
      position: absolute;
      inset-inline: 0;
      top: 50%;
      height: var(--ni-2);
      translate: 0 -50%;
      border-radius: var(--ni-2);
      background: var(--color-yir-separator);
    }
  }

  .yir-track-fill {
    position: absolute;
    inset-inline: 0;
    top: 50%;
    height: var(--ni-2);
    translate: 0 -50%;
    border-radius: var(--ni-2);
    background: var(--color-yir-accent);
    transform: scaleX(0);
    transform-origin: left center;
    transition: transform calc(var(--yir-beat) * 16) var(--yir-ease)
      calc(var(--yir-beat) * 3);

    :global([dir="rtl"]) & {
      transform-origin: right center;
    }
  }

  .is-active .yir-track-fill {
    transform: scaleX(var(--fill));
  }

  .yir-track-tick {
    position: absolute;
    top: 50%;
    width: var(--ni-1);
    height: var(--ni-8);
    translate: 0 -50%;
    background: var(--color-yir-separator);
  }

  .yir-track-pin {
    position: absolute;
    top: 50%;
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 0;
    translate: 0 -50%;
    opacity: 0;
    transition: opacity var(--yir-t-reveal) ease;
    transition-delay: var(--d, 0ms);
  }

  .is-active .yir-track-pin {
    opacity: 1;
  }

  .yir-track-dot {
    flex: none;
    width: var(--ni-12);
    height: var(--ni-12);
    border-radius: 50%;
    border: var(--ni-2) solid var(--color-yir-accent);
    background: var(--color-yir-background);

    .is-hero & {
      background: var(--color-yir-accent);
    }

    .is-now & {
      background: var(--color-yir-accent);
      box-shadow: 0 0 0 var(--ni-4)
        color-mix(in srgb, var(--color-yir-accent) 28%, transparent);
    }

    .is-next & {
      border-style: dashed;
      border-color: var(--color-yir-text-muted);
    }
  }

  .yir-track-number {
    position: absolute;
    bottom: calc(50% + var(--ni-12));
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.08em;
    white-space: nowrap;
    color: var(--color-yir-text-secondary);
    font-variant-numeric: tabular-nums;

    .is-below & {
      bottom: auto;
      top: calc(50% + var(--ni-12));
    }

    .is-hero & {
      color: var(--color-yir-text-accent);
    }

    .is-now & {
      color: var(--color-yir-text-primary);
    }

    .is-next & {
      color: var(--color-yir-text-muted);
    }

    .is-end & {
      inset-inline-end: calc(-1 * var(--ni-6));
    }
  }

  .yir-now {
    display: grid;
    gap: var(--ni-20);
    padding: var(--ni-24);
    border-radius: var(--border-radius-m);
    background: var(--color-yir-surface);

    @container (min-width: 768px) {
      grid-template-columns: auto minmax(0, 1fr);
      align-items: end;
      column-gap: var(--ni-48);
      padding: var(--ni-32);
    }
  }

  .yir-now-count {
    display: flex;
    flex-direction: column;
    gap: var(--ni-8);
  }

  .yir-now-label {
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--color-yir-text-accent);
  }

  .yir-now-number {
    font-family: var(--yir-font-display);
    font-size: clamp(var(--ni-48), 9cqi, var(--ni-96));
    line-height: 0.9;
    color: var(--color-yir-text-primary);
    font-variant-numeric: tabular-nums;
  }

  .yir-now-unit {
    font-size: var(--font-size-title);
    color: var(--color-yir-text-secondary);
  }

  .yir-now-next {
    display: flex;
    flex-direction: column;
    gap: var(--ni-8);
    min-width: 0;
  }

  .yir-now-meter {
    display: flex;
    flex-direction: column;
    gap: var(--ni-6);
  }

  .yir-now-labels {
    position: relative;
    height: var(--ni-16);

    span {
      position: absolute;
      top: 0;
      font-family: var(--yir-font-mono);
      font-size: var(--font-size-tag);
      line-height: var(--ni-16);
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
      translate: -50% 0;

      :global([dir="rtl"]) & {
        translate: 50% 0;
      }
    }
  }

  .yir-now-count-label {
    inset-inline-start: calc(var(--now) * 100%);
    font-weight: 700;
    color: var(--color-yir-text-primary);

    &.is-end {
      inset-inline-start: auto;
      inset-inline-end: 0;
      translate: none;
    }
  }

  .yir-now-mark {
    inset-inline-start: calc(var(--banked) * 100%);
    color: var(--color-yir-text-muted);

    &.is-target {
      inset-inline-start: auto;
      inset-inline-end: 0;
      translate: none;
    }
  }

  .yir-now-bar {
    position: relative;
    height: var(--ni-12);

    // What is still to go: a dotted line under the filled part.
    &::before {
      content: "";
      position: absolute;
      inset-inline: 0;
      top: 50%;
      height: var(--ni-2);
      translate: 0 -50%;
      background: repeating-linear-gradient(
        90deg,
        var(--color-yir-text-muted) 0 var(--ni-4),
        transparent var(--ni-4) var(--ni-8)
      );
    }
  }

  .yir-now-banked,
  .yir-now-delta {
    position: absolute;
    inset-block: 0;
    transform: scaleX(0);
    transform-origin: left center;

    :global([dir="rtl"]) & {
      transform-origin: right center;
    }
  }

  .yir-now-banked {
    inset-inline-start: 0;
    width: calc(var(--banked) * 100%);
    border-start-start-radius: var(--border-radius-pill);
    border-end-start-radius: var(--border-radius-pill);
    background: var(--color-yir-accent);
    transition: transform calc(var(--yir-beat) * 8) var(--yir-ease)
      calc(var(--yir-beat) * 6);
  }

  // The plays since the last milestone: same accent, hatched, so the banked
  // milestone and the run since it read as two things.
  .yir-now-delta {
    inset-inline-start: calc(var(--banked) * 100%);
    width: calc((var(--now) - var(--banked)) * 100%);
    border-start-end-radius: var(--border-radius-pill);
    border-end-end-radius: var(--border-radius-pill);
    background: repeating-linear-gradient(
      -45deg,
      var(--color-yir-accent) 0 var(--ni-4),
      color-mix(in srgb, var(--color-yir-accent) 35%, transparent) var(--ni-4)
        var(--ni-8)
    );
    transition: transform calc(var(--yir-beat) * 6) var(--yir-ease)
      calc(var(--yir-beat) * 14);
  }

  .yir-now-knob {
    position: absolute;
    top: 50%;
    inset-inline-start: calc(var(--now) * 100%);
    width: var(--ni-4);
    height: var(--ni-24);
    border-radius: var(--border-radius-pill);
    background: var(--color-yir-text-primary);
    box-shadow: 0 0 0 var(--ni-2) var(--color-yir-surface);
    translate: -50% -50%;
    opacity: 0;
    transition: opacity var(--yir-t-reveal) ease calc(var(--yir-beat) * 18);

    :global([dir="rtl"]) & {
      translate: 50% -50%;
    }
  }

  .is-active {
    .yir-now-banked,
    .yir-now-delta {
      transform: scaleX(1);
    }

    .yir-now-knob {
      opacity: 1;
    }
  }

  .yir-now-legend {
    display: flex;
    flex-wrap: wrap;
    gap: var(--ni-8) var(--ni-24);
    margin: 0;
    margin-block-start: var(--ni-8);
    padding: 0;
    list-style: none;

    li {
      display: flex;
      align-items: center;
      gap: var(--ni-8);
      font-size: var(--font-size-title);
      color: var(--color-yir-text-primary);
    }

    li::before {
      content: "";
      flex: none;
      width: var(--ni-16);
      height: var(--ni-8);
      border-radius: var(--ni-2);
    }

    .is-since::before {
      background: repeating-linear-gradient(
        -45deg,
        var(--color-yir-accent) 0 var(--ni-2),
        color-mix(in srgb, var(--color-yir-accent) 35%, transparent)
          var(--ni-2) var(--ni-4)
      );
    }

    .is-left::before {
      height: var(--ni-2);
      background: repeating-linear-gradient(
        90deg,
        var(--color-yir-text-muted) 0 var(--ni-4),
        transparent var(--ni-4) var(--ni-6)
      );
    }

    li:not(.is-since, .is-left)::before {
      display: none;
    }
  }

  .yir-now-pace {
    margin: 0;
    font-size: var(--font-size-text);
    color: var(--color-yir-text-secondary);
  }

  .yir-track-months {
    position: relative;
    height: var(--ni-16);
  }

  .yir-track-month {
    position: absolute;
    top: 0;
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--color-yir-text-muted);

    @container (max-width: 560px) {
      &.is-minor {
        display: none;
      }
    }
  }

  .yir-stops {
    display: grid;
    gap: var(--ni-24);

    @container (min-width: 768px) {
      grid-template-columns: minmax(0, 5fr) minmax(0, 4fr);
      align-items: start;
      gap: var(--ni-48);
    }
  }

  .yir-stops-earlier {
    display: flex;
    flex-direction: column;
    margin: 0;
    padding: 0;
    list-style: none;

    .yir-stop {
      padding-block: var(--ni-16);
      border-block-start: var(--ni-1) solid var(--color-yir-separator);

      &:last-child {
        border-block-end: var(--ni-1) solid var(--color-yir-separator);
      }
    }
  }

  .yir-stop {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-areas:
      "ordinal"
      "date";
    align-content: start;
    column-gap: var(--ni-16);
    row-gap: var(--ni-4);
    min-width: 0;

    &.has-entry {
      grid-template-columns: var(--ni-56) minmax(0, 1fr);
      grid-template-areas:
        "poster ordinal"
        "poster date"
        "poster copy";
      grid-template-rows: auto auto 1fr;
    }

    :global(a) {
      grid-area: poster;
    }

    &.is-hero {
      padding: var(--ni-16);
      border: var(--ni-1) solid var(--color-yir-accent);
      border-radius: var(--border-radius-m);
      background: var(--color-yir-surface);

      @container (min-width: 640px) {
        padding: var(--ni-24);
      }
    }

    &.is-hero.has-entry {
      grid-template-columns: var(--ni-96) minmax(0, 1fr);

      @container (min-width: 640px) {
        grid-template-columns: var(--ni-160) minmax(0, 1fr);
        column-gap: var(--ni-24);
      }
    }
  }

  .yir-stop-ordinal {
    grid-area: ordinal;
    font-family: var(--yir-font-display);
    font-size: clamp(var(--ni-24), 3cqi, var(--ni-32));
    line-height: 1;
    color: var(--color-yir-text-primary);
    font-variant-numeric: tabular-nums;

    .is-hero & {
      font-size: clamp(var(--ni-32), 6cqi, var(--ni-64));
      color: var(--color-yir-text-accent);
    }
  }

  .yir-stop-date {
    grid-area: date;
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--color-yir-text-muted);
  }

  .yir-stop-poster {
    display: block;
    aspect-ratio: 2 / 3;
    border-radius: var(--border-radius-s);
    overflow: hidden;
    background: var(--color-yir-surface-chip);

    :global(img) {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .yir-stop-copy {
    grid-area: copy;
    display: flex;
    flex-direction: column;
    gap: var(--ni-4);
    min-width: 0;
    padding-block-start: var(--ni-8);
  }

  .yir-stop-title {
    font-family: var(--yir-font-display);
    font-size: clamp(var(--ni-16), 2.4cqi, var(--ni-20));
    line-height: 1.1;
    overflow-wrap: anywhere;

    .is-hero & {
      font-size: clamp(var(--ni-20), 4cqi, var(--ni-32));
    }
  }

  .yir-stop-season {
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    color: var(--color-yir-text-muted);
  }

  // Page mode: spacing and the hero poster follow the screen height so the
  // whole scene stays one page tall.
  @media #{$page-mode} {
    .yir-milestones {
      gap: clamp(var(--ni-16), 3svh, var(--ni-32));
    }

    .yir-track-line {
      height: clamp(var(--ni-56), 7svh, var(--ni-72));
    }

    .yir-now {
      @container (min-width: 768px) {
        padding: clamp(var(--ni-16), 2.6svh, var(--ni-32));
      }
    }

    .yir-now-number {
      font-size: clamp(var(--ni-48), min(9cqi, 11svh), var(--ni-96));
    }

    .yir-stops {
      @container (min-width: 768px) {
        gap: clamp(var(--ni-24), 4svh, var(--ni-48));
      }
    }

    .yir-stop.is-hero {
      @container (min-width: 640px) {
        padding: clamp(var(--ni-16), 2.6svh, var(--ni-24));
      }
    }

    .yir-stop.is-hero.has-entry {
      @container (min-width: 640px) {
        grid-template-columns: clamp(var(--ni-96), 13svh, var(--ni-160)) minmax(0, 1fr);
      }
    }

    .yir-stops-earlier .yir-stop {
      padding-block: clamp(var(--ni-8), 1.8svh, var(--ni-16));
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .yir-track-fill {
      transform: scaleX(var(--fill));
      transition: none;
    }

    .yir-now-banked,
    .yir-now-delta {
      transform: none;
      transition: none;
    }

    .yir-now-knob {
      opacity: 1;
      transition: none;
    }

    .yir-track-pin {
      opacity: 1;
      transition: none;
    }
  }
</style>
