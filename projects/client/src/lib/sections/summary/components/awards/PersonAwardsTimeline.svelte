<script lang="ts">
  import ListHeader from "$lib/components/lists/ListHeader.svelte";
  import { useCollapsedList } from "$lib/components/lists/section-list/useCollapsedList";
  import type { ListDrilldownProps } from "$lib/components/lists/section-list/models/ListDrilldownProps";
  import Link from "$lib/components/link/Link.svelte";
  import MessageWithBold from "$lib/components/text/MessageWithBold.svelte";
  import Tooltip from "$lib/components/tooltip/Tooltip.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { AwardEntry } from "$lib/requests/models/AwardEntry";
  import { SOURCE_PARAM } from "$lib/sections/summary/constants.ts";
  import { SummaryDrawers } from "$lib/sections/summary/SummaryDrawers.ts";
  import { summaryDrawerNavigation } from "$lib/sections/summary/summaryDrawerNavigation.ts";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import { whenInViewport } from "$lib/utils/actions/whenInViewport.ts";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import { slide } from "svelte/transition";
  import AwardsLiveLine from "./_internal/AwardsLiveLine.svelte";
  import AwardTag from "./_internal/AwardTag.svelte";
  import { toAwardBeamLabels } from "./_internal/toAwardBeamLabels.ts";
  import { toAwardCategoryName } from "./_internal/toAwardCategoryName.ts";
  import { toAwardLiveText } from "./_internal/toAwardLiveText.ts";
  import { toAwardSummary } from "./_internal/toAwardSummary.ts";
  import { toAwardSummaryParts } from "./_internal/toAwardSummaryParts.ts";
  import { toAwardTimeline } from "./_internal/toAwardTimeline.ts";
  import { toAwardTimelineTicks } from "./_internal/toAwardTimelineTicks.ts";
  import { toAwardWorkYear } from "./_internal/toAwardWorkYear.ts";
  import { toAwardYearTooltip } from "./_internal/toAwardYearTooltip.ts";
  import { useCareerTitles } from "./_internal/useCareerTitles.ts";
  import { useAwards } from "./useAwards.ts";

  const LIST_LIMIT = 3;
  /* The axis is inset by this much on each side, so edge pins stay whole. */
  const AXIS_INSETS = 16;

  const { slug }: { slug: string } = $props();

  const slug$ = fromRune(() => slug);
  const { groups } = useAwards(
    fromRune(() => ({ type: "person" as const, slug })),
  );
  const career = useCareerTitles(slug$);
  const isPhone = useMedia(WellKnownMediaQuery.mobile);

  const today = new Date();
  const topGroup = $derived($groups.at(0));
  /* The chart tells its headline's story; VIEW ALL holds the other ceremonies. */
  const entries = $derived(topGroup?.entries ?? []);
  const headline = $derived(
    topGroup
      ? toAwardSummaryParts(toAwardSummary([topGroup])).at(0)
      : undefined,
  );
  const liveText = $derived(toAwardLiveText({ groups: $groups, today }));
  const isCareerReady = $derived($career?.isLoading === false);
  const timeline = $derived(
    toAwardTimeline({ entries, titles: $career?.titles ?? [], today }),
  );
  const hasTitles = $derived(timeline.years.some((year) => year.dots > 0));

  let chartWidth = $state(0);
  let isRevealed = $state(false);
  let focusedYear = $state<number | null>(null);

  const axisWidth = $derived(Math.max(chartWidth - AXIS_INSETS, 0));
  const ticks = $derived(
    toAwardTimelineTicks({
      start: timeline.start,
      end: timeline.end,
      step: $isPhone ? 20 : 10,
      width: axisWidth,
    }),
  );
  const labels = $derived(
    toAwardBeamLabels({
      beams: timeline.beams,
      width: axisWidth,
      hasTitles: !$isPhone,
    }),
  );
  const raisedLines = $derived(
    Math.max(0, ...labels.map((label) => label.line)),
  );
  const beamIndex = $derived(
    new Map(timeline.beams.map((beam, index) => [beam.year, index])),
  );
  const summary = $derived(
    topGroup
      ? m.aria_label_award_timeline_summary({
          ceremony: topGroup.name,
          year: timeline.start,
          wins: topGroup.wins,
          nominations: topGroup.nominations,
        })
      : m.aria_label_award_timeline(),
  );

  const byRecent = (a: AwardEntry, b: AwardEntry) =>
    toAwardWorkYear(b) - toAwardWorkYear(a);
  const wins = $derived(
    entries.filter((entry) => entry.won === true).sort(byRecent),
  );
  const nominations = $derived(
    entries.filter((entry) => entry.won !== true).sort(byRecent),
  );
  const listed = $derived([...wins, ...nominations].slice(0, LIST_LIMIT));

  const { isCollapsed: isListCollapsed, toggle } = $derived(
    useCollapsedList(`awards-timeline-${slug}`),
  );
  const isCollapsed = $derived($isListCollapsed);

  const { buildDrawerLink } = summaryDrawerNavigation();
  const drilldown: ListDrilldownProps = $derived({
    ...buildDrawerLink(SummaryDrawers.Awards, { [SOURCE_PARAM]: "timeline" }),
    source: { id: "awards" },
    label: m.button_text_view_all(),
  });

  function toMediaHref(entry: AwardEntry) {
    return entry.media
      ? UrlBuilder.media(entry.media.type, entry.media.slug)
      : undefined;
  }
</script>

{#snippet liveLine()}
  <AwardsLiveLine text={liveText ?? ""} />
{/snippet}

{#if entries.length > 0 && topGroup && isCareerReady}
  <section class="trakt-person-awards-timeline">
    <ListHeader
      title={m.list_title_awards()}
      collapse={{
        isCollapsed,
        toggle,
        label: isCollapsed
          ? m.button_label_expand_list({ title: m.list_title_awards() })
          : m.button_label_collapse_list({ title: m.list_title_awards() }),
      }}
      titleBadge={liveText && !isCollapsed ? liveLine : undefined}
      drilldown={isCollapsed ? undefined : drilldown}
    />

    {#if !isCollapsed}
      <div class="timeline-content" transition:slide={{ duration: 150 }}>
        <article class="timeline-card">
          <div class="timeline-headline">
            <p class="headline-text" data-kind={headline?.kind}>
              <MessageWithBold message={headline?.message ?? ""} />
            </p>
            <p class="small secondary">
              {m.text_award_career_since({
                ceremony: topGroup.name,
                year: timeline.start,
              })}
            </p>
          </div>

          <div
            class="timeline-chart"
            role="group"
            aria-label={summary}
            data-revealed={isRevealed || undefined}
            data-wins={wins.length > 0 ? "some" : "none"}
            style:--timeline-range={Math.max(timeline.end - timeline.start, 1)}
            style:--timeline-raised-lines={raisedLines}
            bind:clientWidth={chartWidth}
            use:whenInViewport={() => (isRevealed = true)}
          >
            <span class="timeline-axis" aria-hidden="true"></span>

            {#each timeline.beams as beam, index (beam.key)}
              <span
                class="timeline-beam"
                class:is-won={beam.isWon}
                style:--timeline-x={beam.x}
                style:--beam-index={index}
                aria-hidden="true"
              ></span>
            {/each}

            {#each timeline.years as year (year.key)}
              {#if year.dots > 0}
                <span
                  class="timeline-dots"
                  style:--timeline-x={year.x}
                  style:--timeline-dots={year.dots}
                  aria-hidden="true"
                >
                  {#if year.hasMore}
                    <span class="timeline-more">+</span>
                  {/if}
                </span>
              {/if}
            {/each}

            {#each timeline.beams as beam (beam.key)}
              <span
                class="timeline-pin"
                class:is-won={beam.isWon}
                class:is-focused={focusedYear === beam.year}
                style:--timeline-x={beam.x}
                aria-hidden="true"
              ></span>
            {/each}

            {#each labels as label (label.key)}
              <span
                class="beam-label"
                style:--timeline-x={label.x}
                style:--beam-index={beamIndex.get(label.year) ?? 0}
                style:--label-row={label.line}
                style:--label-offset="{label.offset}px"
                aria-hidden="true"
              >
                <span class="beam-year">{label.year}</span>
                {#if label.title}
                  <span class="beam-title">{label.title}</span>
                {/if}
              </span>
            {/each}

            {#each ticks as tick (tick.key)}
              <span
                class="timeline-tick"
                style:--timeline-x={tick.x}
                aria-hidden="true">{tick.year}</span
              >
            {/each}
            <span class="timeline-now" aria-hidden="true"
              >{m.text_award_timeline_now()}</span
            >

            {#each timeline.years as year (year.key)}
              {@const text = toAwardYearTooltip(year)}
              <div class="timeline-column" style:--timeline-x={year.x}>
                <Tooltip
                  content={text}
                  focusable={false}
                  open={focusedYear === year.year}
                  disableHoverableContent
                  openOnTap
                >
                  {#if year.entries.length > 0}
                    <button
                      type="button"
                      class="column-target"
                      aria-label={text}
                      onfocus={() => (focusedYear = year.year)}
                      onblur={() => (focusedYear = null)}
                    ></button>
                  {:else}
                    <span class="column-target"></span>
                  {/if}
                </Tooltip>
              </div>
            {/each}
          </div>

          <div class="timeline-legend">
            {#if wins.length > 0}
              <span class="legend-item">
                <i class="legend-mark is-won"></i>{m.tag_text_award_winner()}
              </span>
            {/if}
            {#if nominations.length > 0}
              <span class="legend-item">
                <i class="legend-mark is-nominee"></i>{m.tag_text_award_nominee()}
              </span>
            {/if}
            {#if hasTitles}
              <span class="legend-item">
                <i class="legend-mark is-title"></i>{m.text_award_timeline_title_dots()}
              </span>
            {/if}
          </div>

          <ul class="timeline-list">
            {#each listed as entry (entry.key)}
              <li class="timeline-list-item">
                <AwardTag won={entry.won} variant="pill" />
                <span class="timeline-list-text">
                  {toAwardCategoryName(entry.category)} ·
                  <Link href={toMediaHref(entry)} color="quiet"
                    >{entry.media?.title}</Link
                  >
                  <span class="timeline-list-year"
                    >{toAwardWorkYear(entry)}</span
                  >
                </span>
              </li>
            {/each}
          </ul>
        </article>
      </div>
    {/if}
  </section>
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-person-awards-timeline {
    display: flex;
    flex-direction: column;
    gap: var(--list-header-gap);
  }

  .timeline-content {
    padding-inline: var(--layout-distance-side);
  }

  .timeline-card {
    display: flex;
    flex-direction: column;
    gap: var(--gap-m);

    padding: var(--gap-m);
    border-radius: var(--border-radius-l);
    background: var(--color-card-background);
  }

  .headline-text {
    font-size: var(--ni-22);
    font-weight: 600;
    line-height: 1.15;

    :global(b) {
      font-weight: inherit;
    }

    &[data-kind="wins"] :global(b),
    &[data-kind="festival"] :global(b) {
      color: var(--color-award-gold-text);
    }
  }

  /*
    Every mark sits on one horizontal scale: --timeline-x runs 0 to 100 along
    the axis, which stops --timeline-inset short of either edge.
  */
  .timeline-chart {
    --timeline-inset: var(--ni-8);
    --timeline-gold: var(--color-award-gold);
    --dot-size: calc(var(--ni-4) + var(--ni-1));
    --dot-step: calc(var(--ni-6) + var(--ni-1));
    --dot-lift: var(--ni-8);
    --pin-won: var(--ni-14);
    --pin-nominee: var(--ni-10);
    --beam-width: var(--ni-52);
    --beam-height: var(--ni-148);
    --label-line: var(--ni-18);
    --axis-top: calc(
      var(--timeline-raised-lines) * var(--label-line) + var(--beam-height)
    );
    --chart-height: calc(var(--axis-top) + var(--ni-48));

    position: relative;
    height: var(--chart-height);

    /* Without wins the tallest beam is a nomination's, so the chart is too. */
    &[data-wins="none"] {
      --axis-top: calc(var(--beam-height) * 0.66 + var(--ni-8));
    }
    margin-block-start: var(--gap-l);

    @include for-tablet-lg-and-below {
      --dot-size: calc(var(--ni-4) * 1.1);
      --dot-step: var(--ni-6);
      --dot-lift: calc(var(--ni-6) + var(--ni-1));
      --beam-width: var(--ni-40);
      --beam-height: var(--ni-136);
    }

    @include for-mobile {
      --timeline-inset: var(--ni-6);
      --dot-size: var(--ni-3);
      --dot-step: var(--ni-4);
      --dot-lift: var(--ni-6);
      --pin-won: var(--ni-11);
      --pin-nominee: calc(var(--ni-6) + var(--ni-1));
      --beam-width: var(--ni-22);
      --beam-height: var(--ni-96);
    }
  }

  .timeline-axis {
    position: absolute;
    inset-inline: 0;
    inset-block-start: var(--axis-top);

    height: var(--ni-2);
    border-radius: var(--ni-2);
    background: var(--color-award-axis);
  }

  .timeline-beam,
  .timeline-dots,
  .timeline-pin,
  .beam-label,
  .timeline-tick,
  .timeline-column {
    position: absolute;
    inset-inline-start: calc(
      var(--timeline-inset) + var(--timeline-x) *
        (100% - 2 * var(--timeline-inset)) / 100
    );
    translate: calc(var(--rtl-sign) * -50%) 0;
  }

  /* A beam narrows onto its pin and fades out as it rises. */
  .timeline-beam {
    --beam-base: var(--pin-won);

    inset-block-end: calc(100% - var(--axis-top) - var(--ni-1));
    width: var(--beam-width);
    height: var(--beam-height);

    clip-path: polygon(
      calc(50% - var(--beam-base) / 2) 100%,
      calc(50% + var(--beam-base) / 2) 100%,
      100% 0,
      0 0
    );
    background: linear-gradient(
      to top,
      color-mix(in srgb, var(--timeline-gold) 55%, transparent),
      transparent
    );
    transform-origin: bottom;
    pointer-events: none;

    &:not(.is-won) {
      --beam-base: var(--pin-nominee);

      width: calc(var(--beam-width) * 0.45);
      height: calc(var(--beam-height) * 0.66);
      background: linear-gradient(
        to top,
        color-mix(in srgb, var(--timeline-gold) 18%, transparent),
        transparent
      );
    }
  }

  /* One dot per title, drawn as a repeating dot tile, stacked from the axis. */
  .timeline-dots {
    inset-block-end: calc(
      100% - var(--axis-top) - var(--ni-1) + var(--dot-lift) -
        var(--dot-step) / 2
    );
    width: var(--dot-step);
    height: calc(var(--timeline-dots) * var(--dot-step));

    background: radial-gradient(
        circle,
        var(--color-award-ink-faint) calc(var(--dot-size) / 2 - 0.5px),
        transparent calc(var(--dot-size) / 2)
      )
      center bottom / var(--dot-step) var(--dot-step) repeat-y;
    pointer-events: none;
  }

  .timeline-more {
    position: absolute;
    inset-block-end: 100%;
    inset-inline: 0;

    height: var(--dot-step);
    color: var(--color-award-ink-faint);
    font-size: var(--font-size-tag);
    font-weight: 700;
    line-height: var(--dot-step);
    text-align: center;
  }

  .timeline-pin {
    inset-block-start: calc(var(--axis-top) + var(--ni-1));
    translate: calc(var(--rtl-sign) * -50%) -50%;

    width: var(--pin-nominee);
    height: var(--pin-nominee);
    box-sizing: border-box;
    border-radius: 50%;

    background: var(--color-card-background);
    box-shadow: inset 0 0 0 var(--ni-2)
      color-mix(in srgb, var(--timeline-gold) 60%, transparent);
    pointer-events: none;

    @media (prefers-reduced-motion: no-preference) {
      transition: scale var(--transition-increment) ease-out;
    }

    &.is-won {
      width: var(--pin-won);
      height: var(--pin-won);

      background: var(--timeline-gold);
      box-shadow: 0 0 0 var(--ni-2) var(--color-card-background);
    }

    &.is-focused {
      scale: 1.25;
    }
  }

  .beam-label {
    inset-block-start: calc(
      (var(--timeline-raised-lines) - var(--label-row)) *
        var(--label-line) + var(--ni-4)
    );
    translate: calc(var(--rtl-sign) * (var(--label-offset) - 50%)) 0;

    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--ni-2);

    white-space: nowrap;
    pointer-events: none;
  }

  .beam-year {
    color: var(--color-award-gold-text);
    font-size: calc(var(--ni-12) + var(--ni-1));
    font-weight: 800;
    font-variant-numeric: tabular-nums;
    line-height: 1.2;
  }

  .beam-title {
    color: var(--color-text-primary);
    font-size: var(--font-size-text-small);
    line-height: 1.2;
  }

  .timeline-tick,
  .timeline-now {
    inset-block-start: calc(var(--axis-top) + var(--ni-14));

    color: var(--color-text-secondary);
    font-size: var(--font-size-text-small);
    font-variant-numeric: tabular-nums;
    line-height: 1.2;
    white-space: nowrap;
    pointer-events: none;
  }

  .timeline-now {
    position: absolute;
    inset-inline-end: 0;

    color: var(--color-text-primary);
    font-weight: 700;
  }

  /* One hover and focus target per year, the chart's full height. */
  .timeline-column {
    inset-block: 0;
    width: max(
      calc((100% - 2 * var(--timeline-inset)) / var(--timeline-range)),
      var(--ni-4)
    );
  }

  .column-target {
    display: block;
    width: 100%;
    height: var(--chart-height);
    padding: 0;

    border: none;
    border-radius: var(--border-radius-s);
    background: transparent;
    cursor: default;
    -webkit-tap-highlight-color: transparent;

    &:focus-visible {
      outline: var(--border-thickness-xs) solid var(--color-input-focus);
      outline-offset: var(--ni-2);
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    .timeline-beam {
      transition: scale 600ms cubic-bezier(0.22, 1, 0.36, 1)
        calc(var(--beam-index) * 80ms);
    }

    .beam-label {
      transition: opacity 300ms ease-out
        calc(var(--beam-index) * 80ms + 360ms);
    }

    .timeline-chart:not([data-revealed]) {
      .timeline-beam {
        scale: 1 0;
      }

      .beam-label {
        opacity: 0;
      }
    }
  }

  .timeline-legend {
    display: flex;
    flex-wrap: wrap;
    column-gap: var(--gap-l);
    row-gap: var(--gap-xxs);

    color: var(--color-text-secondary);

    .legend-item {
      display: inline-flex;
      align-items: center;
      gap: var(--gap-xs);
    }

    .legend-mark {
      flex: none;
      width: var(--ni-10);
      height: var(--ni-10);
      box-sizing: border-box;
      border-radius: 50%;

      &.is-won {
        width: var(--ni-12);
        height: var(--ni-12);
        background: var(--color-award-gold);
      }

      &.is-nominee {
        box-shadow: inset 0 0 0 var(--ni-2)
          color-mix(in srgb, var(--color-award-gold) 60%, transparent);
      }

      &.is-title {
        width: var(--ni-6);
        height: var(--ni-6);
        background: var(--color-award-ink-faint);
      }
    }
  }

  .timeline-list {
    display: flex;
    flex-direction: column;
    gap: var(--ni-10);

    margin: 0;
    padding: var(--gap-m) 0 0;
    list-style: none;
    border-block-start: var(--ni-1) solid var(--color-award-tag-ring);
  }

  .timeline-list-item {
    display: flex;
    align-items: center;
    gap: var(--gap-s);

    @include for-mobile {
      flex-direction: column;
      align-items: flex-start;
      gap: var(--gap-xxs);
    }
  }

  .timeline-list-text {
    min-width: 0;
    color: var(--color-text-primary);
    font-size: var(--ni-16);

    @include for-mobile {
      font-size: var(--font-size-text);
    }
  }

  .timeline-list-year {
    color: var(--color-text-secondary);
    font-size: inherit;
  }
</style>
