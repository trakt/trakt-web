<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import { languageTag } from "$lib/features/i18n";
  import * as m from "$lib/features/i18n/messages";
  import { toPluralMessage } from "$lib/utils/formatting/string/toPluralMessage.ts";
  import { formatNumber } from "$lib/utils/format/formatNumber";
  import { toPercentage } from "$lib/utils/formatting/number/toPercentage";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import { bucketYirEraDecades } from "../extended/bucketYirEraDecades";
  import type { YirEra } from "../extended/YirEra";
  import YirScene from "./YirScene.svelte";

  const DECADE_THRESHOLD = 20;
  const ALL_LABELS_LIMIT = 8;
  const NARROW_LABELS_LIMIT = 5;
  const AXIS_CLEARANCE = 3;
  const MAX_TITLES = 8;

  const {
    id,
    index,
    era,
  }: {
    id: string;
    index: number;
    era: YirEra;
  } = $props();

  const first = $derived(era.years.at(0)?.year ?? era.medianYear);
  const last = $derived(era.years.at(-1)?.year ?? era.medianYear);
  const medianDecade = $derived(Math.floor(era.medianYear / 10) * 10);

  // "Half came from {year} or earlier" says nothing when {year} is the newest
  // year on the chart; then the share from that year is the story.
  const caption = $derived.by(() => {
    if (era.medianYear !== last) {
      return m.yir_2026_report_era_caption({ year: String(era.medianYear) });
    }
    const total = era.years.reduce((sum, { count }) => sum + count, 0);
    const newest = era.years.at(-1)?.count ?? 0;
    return m.yir_2026_scene_era_caption_newest({
      share: toPercentage(total > 0 ? newest / total : 0, languageTag()),
      year: String(era.medianYear),
    });
  });

  const bars = $derived(
    last - first > DECADE_THRESHOLD
      ? bucketYirEraDecades({ years: era.years }).map(({ decade, count, titles }) => ({
          key: decade,
          count,
          titles,
          isMedian: decade === medianDecade,
          label: m.yir_2026_report_era_decade({ decade: String(decade) }),
        }))
      : era.years.map(({ year, count, titles }) => ({
          key: year,
          count,
          titles,
          isMedian: year === era.medianYear,
          label: String(year),
        })),
  );

  const medianPosition = $derived(bars.findIndex(({ isMedian }) => isMedian));

  // Few bars get a label each on wide screens; otherwise only the ends and
  // the era itself, and an end too close to the era gives way to it.
  const isMajorLabel = (position: number) => {
    if (position === medianPosition) return true;
    const isEnd = position === 0 || position === bars.length - 1;
    return isEnd && Math.abs(position - medianPosition) > AXIS_CLEARANCE;
  };

  let picked = $state<number | null>(null);

  const selected = $derived(
    bars.find(({ key }) => key === picked) ??
      bars.find(({ isMedian }) => isMedian) ??
      bars.at(0),
  );
  const shown = $derived(selected?.titles.slice(0, MAX_TITLES) ?? []);
  const hidden = $derived(
    Math.max(0, (selected?.titles.length ?? 0) - MAX_TITLES),
  );

  const playsLabel = (count: number) =>
    `${formatNumber(count)} ${toPluralMessage(count, m.yir_unit_play, m.yir_unit_plays)}`;

  const max = $derived(Math.max(1, ...bars.map(({ count }) => count)));

  // One huge decade would flatten the rest, so heights follow a log curve:
  // a single play still shows, and the printed counts stay exact.
  const heightOf = (count: number) => Math.log1p(count) / Math.log1p(max);

  const showsValue = (key: number) =>
    bars.length <= ALL_LABELS_LIMIT || key === selected?.key;
  const oldestYear = $derived(era.oldest.year ?? first);
</script>

<YirScene
  {id}
  {index}
  kicker={m.yir_2026_report_era_kicker()}
  title={m.yir_2026_scene_era_title({ year: String(era.medianYear) })}
  lead={caption}
>
  {#snippet children(isInView)}
    <div class="yir-era-body">
    <div
      class="yir-era-chart"
      class:is-active={isInView}
      data-reveal
      style:--d="calc(var(--yir-beat) * 2)"
      style:--bars={bars.length}
    >
      <span class="yir-era-label" id="yir-era-chart-label-{id}">
        {m.yir_2026_report_era_chart_label()}
      </span>
      <div
        class="yir-era-bars"
        role="group"
        aria-labelledby="yir-era-chart-label-{id}"
      >
        {#each bars as bar, position (bar.key)}
          <button
            type="button"
            class="yir-era-bar"
            class:is-median={bar.isMedian}
            aria-pressed={selected?.key === bar.key}
            aria-label="{bar.label}: {playsLabel(bar.count)}"
            class:is-empty={bar.count === 0}
            disabled={bar.count === 0}
            onpointerenter={(event) => {
              if (event.pointerType === "mouse") picked = bar.key;
            }}
            onfocus={() => (picked = bar.key)}
            onclick={() => (picked = bar.key)}
          >
            <i
              style:--v={heightOf(bar.count)}
              style:--i="calc(var(--yir-beat) * {Math.min(position * 0.18, 9)})"
            ></i>
            {#if showsValue(bar.key)}
              <span class="yir-era-value" style:--v={heightOf(bar.count)}>
                {formatNumber(bar.count)}
              </span>
            {/if}
          </button>
        {/each}
      </div>
      <div
        class="yir-era-axis"
        class:is-few={bars.length <= NARROW_LABELS_LIMIT}
        aria-hidden="true"
      >
        {#each bars as bar, position (bar.key)}
          <span
            class:is-median={bar.isMedian}
            class:is-minor={!isMajorLabel(position)}
            data-edge={position === 0
              ? "start"
              : position === bars.length - 1
                ? "end"
                : undefined}
          >
            {isMajorLabel(position) || bars.length <= ALL_LABELS_LIMIT
              ? bar.label
              : ""}
          </span>
        {/each}
      </div>
      <span class="yir-era-hint">{m.yir_2026_scene_era_hint()}</span>
      <span class="yir-era-hint">{m.yir_2026_scene_era_curve()}</span>
    </div>

    {#if selected}
      <div
        class="yir-era-panel"
        data-reveal
        style:--d="calc(var(--yir-beat) * 3)"
      >
        <p class="yir-era-heading" aria-live="polite" aria-atomic="true">
          {selected.label} · {playsLabel(selected.count)}
        </p>
        {#key selected.key}
          <ol class="yir-era-titles">
            {#each shown as item (item.entry.key)}
              <li>
                <Link
                  href={UrlBuilder.media(item.entry.type, item.entry.slug)}
                  color="inherit"
                >
                  <div class="yir-era-poster">
                    <CrossOriginImage
                      src={item.entry.poster.url.medium}
                      alt=""
                    />
                  </div>
                  <span data-hover-line class="yir-era-title">
                    {item.entry.title}
                  </span>
                  <span class="yir-era-plays">{playsLabel(item.plays)}</span>
                </Link>
              </li>
            {/each}
          </ol>
        {/key}
        <p class="yir-era-more">
          {#if hidden > 0}
            {m.yir_2026_scene_era_more({ count: formatNumber(hidden) })}
          {/if}
        </p>
      </div>
    {/if}
    </div>

    <p class="yir-era-oldest" data-reveal style:--d="calc(var(--yir-beat) * 4)">
      <Link
        href={UrlBuilder.media(era.oldest.type, era.oldest.slug)}
        color="inherit"
      >
        <span data-hover-line>
          {m.yir_2026_report_era_oldest({
            title: era.oldest.title,
            year: String(oldestYear),
          })}
        </span>
      </Link>
    </p>
  {/snippet}
</YirScene>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .yir-era-chart {
    display: flex;
    flex-direction: column;
    gap: var(--ni-16);
    min-width: 0;
  }

  .yir-era-label,
  .yir-era-axis,
  .yir-era-hint,
  .yir-era-plays,
  .yir-era-more {
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--color-yir-text-muted);
  }

  .yir-era-hint {
    text-transform: none;
    letter-spacing: 0.04em;
  }

  .yir-era-bars {
    display: grid;
    grid-template-columns: repeat(var(--bars), minmax(0, 1fr));
    align-items: end;
    gap: clamp(var(--ni-2), 0.4vw, var(--ni-6));
    height: clamp(var(--ni-160), 28vw, var(--ni-320));
    padding-block-start: var(--ni-24);
  }

  .yir-era-value {
    position: absolute;
    inset-inline: 0;
    bottom: calc(max(var(--ni-2), var(--v) * 100%) + var(--ni-6));
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    line-height: 1;
    text-align: center;
    font-variant-numeric: tabular-nums;
    color: var(--color-yir-text-secondary);
    opacity: 0;
    transition: opacity var(--yir-t-reveal) ease
      calc(var(--i, 0ms) + var(--yir-beat) * 6);

    [aria-pressed="true"] > & {
      color: var(--color-yir-text-accent);
    }

    .is-empty > & {
      color: var(--color-yir-text-muted);
    }
  }

  .is-active .yir-era-value {
    opacity: 1;
  }

  .yir-era-bar {
    position: relative;
    display: flex;
    align-items: flex-end;
    height: 100%;
    min-width: 0;
    min-height: var(--ni-24);
    padding: 0;
    border: 0;
    background: transparent;
    cursor: pointer;

    &:disabled {
      cursor: default;
    }

    &:focus-visible {
      outline: var(--ni-2) solid var(--color-yir-text-accent);
      outline-offset: var(--ni-2);
    }

    i {
      display: block;
      width: 100%;
      height: max(var(--ni-2), calc(var(--v) * 100%));
      border-radius: var(--ni-2) var(--ni-2) 0 0;
      background: color-mix(
        in srgb,
        var(--color-yir-accent) 45%,
        var(--color-yir-background)
      );
      transform-origin: bottom;
      transform: scaleY(0);
      transition:
        transform calc(var(--yir-beat) * 9) var(--yir-ease) var(--i),
        background-color var(--yir-t-quick) ease;
    }

    &[aria-pressed="true"] i {
      background: var(--color-yir-accent);
    }

    // Nothing from this period: a dotted floor, so it never passes for one play.
    &.is-empty i {
      height: var(--ni-2);
      background: repeating-linear-gradient(
        90deg,
        var(--color-yir-text-muted) 0 var(--ni-4),
        transparent var(--ni-4) var(--ni-8)
      );
    }

    &.is-median::before {
      content: "";
      position: absolute;
      inset-block-start: 0;
      inset-inline: 0;
      height: var(--ni-4);
      border-radius: var(--ni-2);
      background: var(--color-yir-text-accent);
    }
  }

  .is-active .yir-era-bar i {
    transform: scaleY(1);
  }

  .yir-era-axis {
    display: grid;
    grid-template-columns: repeat(var(--bars), minmax(0, 1fr));
    gap: clamp(var(--ni-2), 0.4vw, var(--ni-6));

    span {
      justify-self: center;
      white-space: nowrap;
    }

    [data-edge="start"] {
      justify-self: start;
    }

    [data-edge="end"] {
      justify-self: end;
    }

    .is-median {
      color: var(--color-yir-text-accent);
    }

    @container (max-width: 639px) {
      &:not(.is-few) .is-minor {
        visibility: hidden;
      }
    }
  }

  .yir-era-panel {
    display: flex;
    flex-direction: column;
    gap: var(--ni-16);
    min-width: 0;
  }

  .yir-era-heading {
    margin: 0;
    font-family: var(--yir-font-display);
    font-size: clamp(var(--ni-24), 3vw, var(--ni-40));
    line-height: 1;
    color: var(--color-yir-accent);
  }

  .yir-era-titles {
    display: flex;
    gap: var(--ni-16);
    margin: 0;
    padding: 0;
    list-style: none;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
    animation: yir-era-swap var(--yir-t-quick) ease both;

    li {
      flex: 0 0 var(--ni-96);
      min-width: 0;
      scroll-snap-align: start;
    }

    :global(a) {
      display: flex;
      flex-direction: column;
      gap: var(--ni-4);
    }

    @include for-tablet-lg {
      display: grid;
      grid-template-columns: repeat(8, minmax(0, 1fr));
      overflow: visible;

      li {
        flex: initial;
      }
    }
  }

  .yir-era-poster {
    position: relative;
    aspect-ratio: 2 / 3;
    margin-bottom: var(--ni-4);
    border-radius: var(--border-radius-s);
    background: var(--color-yir-surface-chip);

    :global(img) {
      position: absolute;
      inset: 0;
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      border-radius: inherit;
    }
  }

  .yir-era-title {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    overflow: hidden;
    min-height: 2lh;
    font-size: var(--font-size-tag);
    font-weight: 600;
    line-height: 1.25;
  }

  .yir-era-more {
    margin: 0;
    min-height: 1lh;
  }

  .yir-era-oldest {
    margin: 0;
    font-family: var(--yir-font-display);
    font-size: clamp(var(--ni-24), 3.4vw, var(--ni-48));
    line-height: 1.05;
  }

  @keyframes yir-era-swap {
    from {
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .yir-era-bar i {
      transform: none;
      transition: none;
    }

    .yir-era-titles {
      animation: none;
    }
  }

  .yir-era-body {
    display: contents;
  }

  @media (hover: hover) and (pointer: fine) and (min-width: 1024px) and (min-height: 600px) {
    .yir-era-body {
      display: flex;
      flex-direction: column;
      gap: clamp(var(--ni-24), min(5vw, 4.5svh), var(--ni-64));
    }

    .yir-era-chart,
    .yir-era-panel {
      gap: clamp(var(--ni-8), 1.6svh, var(--ni-16));
    }

    .yir-era-bars {
      height: clamp(var(--ni-96), 24svh, var(--ni-320));
    }

    .yir-era-heading {
      font-size: clamp(var(--ni-24), min(3vw, 5svh), var(--ni-40));
    }

    .yir-era-poster {
      width: min(100%, calc(14svh * 2 / 3));
    }

    @container (min-width: 800px) {
      .yir-era-body {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        align-items: start;
        gap: var(--ni-48);
      }

      .yir-era-titles {
        grid-template-columns: repeat(4, minmax(0, 1fr));
        row-gap: clamp(var(--ni-8), 1.6svh, var(--ni-16));
      }
    }

    .yir-era-oldest {
      font-size: clamp(var(--ni-24), min(3.4vw, 5svh), var(--ni-48));
    }
  }
</style>
