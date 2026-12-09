<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import * as m from "$lib/features/i18n/messages";
  import { toPluralMessage } from "$lib/utils/formatting/string/toPluralMessage.ts";
  import { formatDecimal } from "$lib/utils/format/formatDecimal";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import type { YirHotTake } from "../extended/YirHotTake";
  import type { YirHotTakes } from "../extended/YirHotTakes";
  import YirScene from "./YirScene.svelte";

  const TRACK_CEILING = 10;
  const DEFAULT_FLOOR = 5;

  const {
    id,
    index,
    takes,
  }: {
    id: string;
    index: number;
    takes: YirHotTakes;
  } = $props();

  const rows = $derived([
    ...takes.hot.map((take) => ({ take, isCold: false })),
    ...(takes.coldest ? [{ take: takes.coldest, isCold: true }] : []),
  ]);

  const floor = $derived(
    Math.min(
      DEFAULT_FLOOR,
      Math.floor(
        Math.min(...rows.flatMap(({ take }) => [take.yours, take.trakt])),
      ),
    ),
  );

  const place = (value: number) =>
    ((value - floor) / (TRACK_CEILING - floor)) * 100;

  const signed = (diff: number) =>
    `${diff > 0 ? "+" : "−"}${formatDecimal(Math.abs(diff))}`;

  const label = (take: YirHotTake) =>
    m.yir_2026_report_taste_row({
      yours: String(take.yours),
      trakt: formatDecimal(take.trakt),
      diff: signed(take.diff),
    });

  const averageDiff = $derived(takes.averageDiff ?? 0);
  const points = $derived(
    `${formatDecimal(Math.abs(averageDiff))} ${toPluralMessage(
      Math.abs(averageDiff),
      m.yir_2026_report_taste_point,
      m.yir_2026_report_taste_points,
    )}`,
  );
  const summary = $derived(
    averageDiff > 0
      ? m.yir_2026_report_taste_hotter({ points })
      : m.yir_2026_report_taste_cooler({ points }),
  );
</script>

<YirScene
  {id}
  {index}
  kicker={m.yir_2026_report_taste_kicker()}
  title={m.yir_2026_report_taste_title()}
  lead={takes.averageDiff === null ? undefined : summary}
>
  <ol class="yir-takes">
    {#each rows as { take, isCold }, position (take.entry.key)}
      {@const href = UrlBuilder.media(take.entry.type, take.entry.slug)}
      <li
        class:is-cold={isCold}
        data-reveal
        style:--d="calc(var(--yir-beat) * {position + 1} * 0.8)"
        style:--yours={place(take.yours)}
        style:--trakt={place(take.trakt)}
        style:--lo={Math.min(place(take.yours), place(take.trakt))}
        style:--span={Math.abs(place(take.yours) - place(take.trakt))}
        style:--origin={place(take.trakt) <= place(take.yours) ? 0 : 100}
      >
        {#if isCold}
          <span class="yir-take-flag">{m.yir_2026_report_taste_coldest()}</span>
        {/if}
        <div class="yir-take-poster">
          <Link {href} color="inherit">
            <CrossOriginImage src={take.entry.poster.url.medium} alt="" />
          </Link>
        </div>
        <div class="yir-take-title-cell">
          <Link {href} color="inherit">
            <span data-hover-line class="yir-take-title">{take.entry.title}</span>
          </Link>
        </div>
        <span class="yir-take-diff" aria-hidden="true">{signed(take.diff)}</span>
        <span class="yir-take-sr">{label(take)}</span>
        <div class="yir-take-meter" aria-hidden="true">
          <span class="yir-take-value is-you">
            {m.yir_2026_report_taste_you()}
            <b>{formatDecimal(take.yours)}</b>
          </span>
          <div class="yir-take-track">
            <i class="yir-take-gap"></i>
            <b class="yir-take-tick"></b>
            <b class="yir-take-knob"></b>
          </div>
          <span class="yir-take-value is-trakt">
            {m.yir_2026_report_taste_trakt()}
            <b>{formatDecimal(take.trakt)}</b>
          </span>
        </div>
      </li>
    {/each}
  </ol>
</YirScene>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  $page-mode: "(hover: hover) and (pointer: fine) and (min-width: 1024px) and (min-height: 600px)";

  .yir-takes {
    display: flex;
    flex-direction: column;
    margin: 0;
    padding: 0;
    list-style: none;

    li {
      position: relative;
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) auto;
      grid-template-areas:
        "flag flag flag"
        "poster title diff"
        "poster meter meter";
      grid-template-rows: auto auto 1fr;
      column-gap: var(--ni-16);
      align-items: start;
      padding-block: var(--ni-24);
      border-bottom: var(--ni-1) solid var(--color-yir-separator);

      @include for-tablet-lg {
        column-gap: var(--ni-32);
        grid-template-areas:
          "flag flag flag"
          "poster title diff"
          "poster meter diff";
      }
    }
  }

  .yir-take-flag {
    grid-area: flag;
    margin-block-end: var(--ni-12);
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--color-yir-text-muted);
  }

  .yir-take-poster {
    grid-area: poster;
    width: var(--ni-72);
    aspect-ratio: 2 / 3;
    border-radius: var(--border-radius-m);
    overflow: hidden;
    background: var(--color-yir-surface-chip);

    @include for-tablet-lg {
      width: var(--ni-112);
    }

    @include for-desktop {
      width: var(--ni-120);
    }

    :global(a),
    :global(img) {
      display: block;
      width: 100%;
      height: 100%;
    }

    :global(img) {
      object-fit: cover;
    }
  }

  .yir-take-title-cell {
    grid-area: title;
    align-self: end;
  }

  .yir-take-title {
    font-family: var(--yir-font-display);
    font-size: clamp(var(--ni-24), 3.4vw, var(--ni-48));
    line-height: 1.05;
  }

  .yir-take-diff {
    grid-area: diff;
    align-self: start;
    font-family: var(--yir-font-display);
    font-size: clamp(var(--ni-28), 4vw, var(--ni-64));
    line-height: 1;
    color: var(--color-yir-text-accent);
    font-variant-numeric: tabular-nums;

    @include for-tablet-lg {
      align-self: center;
    }
  }

  .is-cold .yir-take-diff {
    color: var(--color-yir-text-muted);
  }

  .yir-take-sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  .yir-take-meter {
    grid-area: meter;
    align-self: center;
    position: relative;
    margin-inline: var(--ni-24);
    padding-block: var(--ni-24) var(--ni-24);
  }

  .yir-take-value {
    position: absolute;
    inset-inline-start: calc(var(--yours) * 1%);
    translate: -50% 0;
    display: inline-flex;
    gap: var(--ni-6);
    white-space: nowrap;
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--color-yir-text-muted);
    font-variant-numeric: tabular-nums;

    :global([dir="rtl"]) & {
      translate: 50% 0;
    }

    b {
      font-weight: inherit;
    }

    &.is-you {
      top: 0;
      color: var(--color-yir-text-accent);
    }

    &.is-trakt {
      bottom: 0;
      inset-inline-start: calc(var(--trakt) * 1%);
      color: var(--color-yir-text-primary);
    }
  }

  .is-cold .yir-take-value.is-you {
    color: var(--color-yir-text-muted);
  }

  .yir-take-track {
    position: relative;
    height: var(--ni-12);
    border-radius: var(--border-radius-pill, 999px);
    background: var(--color-yir-surface-chip);
  }

  .yir-take-gap {
    position: absolute;
    inset-block: 0;
    inset-inline-start: calc(var(--lo) * 1%);
    width: calc(var(--span) * 1%);
    background: var(--color-yir-accent);
    transform-origin: calc(var(--origin) * 1%) center;
    transform: scaleX(0);
    transition: transform calc(var(--yir-beat) * 6) var(--yir-ease) calc(var(--d) + var(--yir-beat) * 3);

    :global([dir="rtl"]) & {
      transform-origin: calc((100 - var(--origin)) * 1%) center;
    }
  }

  .is-cold .yir-take-gap {
    background: var(--color-yir-text-muted);
  }

  :global(.is-in) .yir-take-gap {
    transform: scaleX(1);
  }

  .yir-take-tick,
  .yir-take-knob {
    position: absolute;
    top: 50%;
    box-sizing: border-box;
    translate: -50% -50%;
    scale: 0;
    transition: scale calc(var(--yir-beat) * 4) cubic-bezier(0.3, 1.6, 0.5, 1) calc(var(--d) + var(--yir-beat) * 2);

    :global([dir="rtl"]) & {
      translate: 50% -50%;
    }
  }

  .yir-take-tick {
    inset-inline-start: calc(var(--trakt) * 1%);
    width: var(--ni-4);
    height: var(--ni-28);
    border-radius: var(--ni-2);
    background: var(--color-yir-text-primary);
  }

  .yir-take-knob {
    inset-inline-start: calc(var(--yours) * 1%);
    width: var(--ni-24);
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--color-yir-background);
    border: var(--ni-4) solid var(--color-yir-accent);
  }

  .is-cold .yir-take-knob {
    border-color: var(--color-yir-text-muted);
  }

  :global(.is-in) .yir-take-tick,
  :global(.is-in) .yir-take-knob {
    scale: 1;
  }

  // Page mode: every row is sized by screen height so all of them fit one page.
  @media #{$page-mode} {
    .yir-takes li {
      padding-block: clamp(var(--ni-8), 1svh, var(--ni-24));
    }

    .yir-take-flag {
      margin-block-end: clamp(var(--ni-4), 1svh, var(--ni-12));
    }

    .yir-take-poster {
      width: clamp(var(--ni-56), 7.5svh, var(--ni-120));
    }

    .yir-take-title {
      font-size: clamp(var(--ni-24), min(3.4vw, 4.4svh), var(--ni-48));
    }

    .yir-take-diff {
      font-size: clamp(var(--ni-28), min(4vw, 6svh), var(--ni-64));
    }

    .yir-take-meter {
      padding-block: var(--ni-22) var(--ni-24);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .yir-take-gap {
      transform: none;
      transition: none;
    }

    .yir-take-tick,
    .yir-take-knob {
      scale: 1;
      transition: none;
    }
  }
</style>
