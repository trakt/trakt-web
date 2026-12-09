<script lang="ts">
  import CaretLeftIcon from "$lib/components/icons/CaretLeftIcon.svelte";
  import CaretRightIcon from "$lib/components/icons/CaretRightIcon.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import type { UserHistory } from "$lib/features/auth/stores/useCurrentUserHistory";
  import * as m from "$lib/features/i18n/messages";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import { formatNumber } from "$lib/utils/format/formatNumber";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import { isSeenInYear } from "../editorial/isSeenInYear";
  import { tallyYirSeen } from "../editorial/tallyYirSeen";
  import type { YirEditorial } from "../editorial/YirEditorial";
  import type { YirEditorialCredit } from "../editorial/YirEditorialCredit";
  import { isPagingKeyBlocked } from "../paging/isPagingKeyBlocked";
  import YirScene from "./YirScene.svelte";

  const {
    id,
    index,
    editorial,
    history,
  }: {
    id: string;
    index: number;
    editorial: YirEditorial;
    history: UserHistory | null;
  } = $props();

  type Trend = YirEditorial["trends"][number];

  // Up to five posters a row; longer strips split into two even rows.
  const MAX_COLUMNS = 5;

  let active = $state(0);
  let direction = $state(1);
  let stage = $state<HTMLElement>();

  const trends = $derived(editorial.trends);
  const trend = $derived(trends.at(active));
  const columnsFor = (count: number) =>
    count <= MAX_COLUMNS ? count : Math.ceil(count / 2);

  const show = (index: number, step: number) => {
    active = (index + trends.length) % trends.length;
    direction = step;
  };

  // Left and right step through the trends while the scene is on screen;
  // the review header keeps ctrl/cmd + arrows for switching years.
  $effect(() => {
    if (!stage) return;
    let isOnScreen = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        isOnScreen = entry?.isIntersecting ?? false;
      },
      { threshold: 0.5 },
    );
    observer.observe(stage);

    const onKey = (event: KeyboardEvent) => {
      if (!isOnScreen || isPagingKeyBlocked(event)) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      const step = event.key === "ArrowRight" ? 1 : -1;
      show(active + step, step);
    };
    window.addEventListener("keydown", onKey);

    return () => {
      observer.disconnect();
      window.removeEventListener("keydown", onKey);
    };
  });

  const trendCopy: Record<
    Trend["id"],
    { title: () => string; caption: () => string }
  > = {
    bw: {
      title: m.yir_2026_report_trend_bw_title,
      caption: m.yir_2026_report_trend_bw_caption,
    },
    grey: {
      title: m.yir_2026_report_trend_grey_title,
      caption: m.yir_2026_report_trend_grey_caption,
    },
    boat: {
      title: m.yir_2026_report_trend_boat_title,
      caption: m.yir_2026_report_trend_boat_caption,
    },
    twins: {
      title: m.yir_2026_report_trend_twins_title,
      caption: m.yir_2026_report_trend_twins_caption,
    },
    bossy: {
      title: m.yir_2026_report_trend_bossy_title,
      caption: m.yir_2026_report_trend_bossy_caption,
    },
    killing: {
      title: m.yir_2026_report_trend_killing_title,
      caption: m.yir_2026_report_trend_killing_caption,
    },
  };

  const kindLabel: Record<Trend["kind"], () => string> = {
    poster: m.yir_2026_report_trend_poster,
    story: m.yir_2026_report_trend_story,
    title: m.yir_2026_report_trend_title,
  };

  const isSeen = (credit: YirEditorialCredit) =>
    history ? isSeenInYear({ history, credit, year: editorial.year }) : false;

  const seenResult = (trend: Trend) => {
    if (!history) return null;
    const { seen, total } = tallyYirSeen({
      history,
      credits: trend.titles,
      year: editorial.year,
    });

    return {
      isSeen: seen > 0,
      label: seen === 0
        ? m.yir_2026_report_seen_none()
        : m.yir_2026_report_seen_count({
          count: formatNumber(seen),
          total: formatNumber(total),
        }),
    };
  };
</script>

<YirScene
  {id}
  {index}
  kicker={m.yir_2026_poster_trends_kicker()}
  title={m.yir_2026_poster_trends_title({ count: formatNumber(editorial.trends.length) })}
>
  {#if trend}
    {@const result = seenResult(trend)}
    <div class="yir-trend-show" bind:this={stage} data-reveal style:--d="calc(var(--yir-beat) * 2)">
      <div class="yir-trend-top">
        {#key trend.id}
          <header class="yir-trend-head" style:--dir={direction}>
            <span class="yir-poster-trend-kind">{kindLabel[trend.kind]()}</span>
            <h3 class="yir-poster-trend-title">{trendCopy[trend.id].title()}</h3>
            <p class="yir-poster-trend-caption">{trendCopy[trend.id].caption()}</p>
            {#if result}
              <span class="yir-poster-trend-pill" class:is-seen={result.isSeen}>
                {result.label}
              </span>
            {/if}
          </header>
        {/key}

        <div class="yir-trend-nav">
          <button
            type="button"
            class="yir-trend-arrow"
            aria-label={m.yir_2026_scene_trends_previous()}
            onclick={() => show(active - 1, -1)}
          >
            <CaretLeftIcon />
          </button>
          <ol class="yir-trend-steps">
            {#each trends as item, position (item.id)}
              <li>
                <button
                  type="button"
                  class="yir-trend-step"
                  class:is-active={position === active}
                  aria-current={position === active ? "step" : undefined}
                  aria-label={m.yir_2026_scene_trends_show({
                    number: formatNumber(position + 1),
                    title: trendCopy[item.id].title(),
                  })}
                  onclick={() => show(position, position >= active ? 1 : -1)}
                ></button>
              </li>
            {/each}
          </ol>
          <span class="yir-trend-count" aria-live="polite">
            {m.yir_2026_scene_trends_position({
              current: formatNumber(active + 1),
              total: formatNumber(trends.length),
            })}
          </span>
          <button
            type="button"
            class="yir-trend-arrow"
            aria-label={m.yir_2026_scene_trends_next()}
            onclick={() => show(active + 1, 1)}
          >
            <CaretRightIcon />
          </button>
        </div>
      </div>

      {#key trend.id}
        <ul
          class="yir-poster-trend-posters"
          style:--cols={columnsFor(trend.titles.length)}
          style:--dir={direction}
        >
          {#each trend.titles as title, position (title.id)}
            <li class:is-seen={isSeen(title)} style:--i={position}>
              <Link href={UrlBuilder.movie(title.slug)} color="inherit">
                <span class="yir-poster-trend-art">
                  <CrossOriginImage src={title.poster} alt={title.title} />
                </span>
              </Link>
            </li>
          {/each}
        </ul>
      {/key}
    </div>
  {/if}
</YirScene>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  $page-mode: "(hover: hover) and (pointer: fine) and (min-width: 1024px) and (min-height: 600px)";

  .yir-trend-show {
    display: flex;
    flex-direction: column;
    gap: var(--ni-32);
    min-width: 0;
  }

  .yir-trend-top {
    display: flex;
    flex-direction: column;
    gap: var(--ni-24);

    @container (min-width: 900px) {
      flex-direction: row;
      align-items: flex-start;
      justify-content: space-between;
      gap: var(--ni-48);
    }
  }

  .yir-trend-head {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--ni-12);
    min-width: 0;
    animation: yir-trend-in calc(var(--yir-beat) * 6) var(--yir-ease) both;
  }

  .yir-trend-nav {
    display: flex;
    flex: none;
    align-items: center;
    gap: var(--ni-12);
  }

  .yir-trend-steps {
    display: flex;
    gap: var(--ni-6);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .yir-trend-step {
    display: block;
    inline-size: var(--ni-16);
    block-size: var(--ni-24);
    padding: 0;
    border: 0;
    background: transparent;
    cursor: pointer;

    // The visible bar is thin; the button keeps a comfortable hit area.
    &::before {
      content: "";
      display: block;
      block-size: var(--ni-4);
      border-radius: var(--border-radius-pill);
      background: var(--color-yir-separator);
      transition:
        background-color var(--yir-t-quick) ease,
        inline-size calc(var(--yir-beat) * 4) var(--yir-ease);
    }

    &.is-active {
      inline-size: var(--ni-40);

      &::before {
        background: var(--color-yir-accent);
      }
    }

    &:focus-visible {
      outline: var(--ni-2) solid var(--color-yir-text-accent);
      outline-offset: var(--ni-2);
      border-radius: var(--border-radius-s);
    }

    @include for-mouse {
      &:hover::before {
        background: var(--color-yir-text-muted);
      }

      &.is-active:hover::before {
        background: var(--color-yir-accent);
      }
    }
  }

  .yir-trend-count {
    min-inline-size: 4ch;
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.1em;
    text-align: center;
    color: var(--color-yir-text-muted);
    font-variant-numeric: tabular-nums;
  }

  .yir-trend-arrow {
    display: grid;
    place-items: center;
    inline-size: var(--ni-40);
    block-size: var(--ni-40);
    padding: 0;
    border: var(--ni-1) solid var(--color-yir-separator);
    border-radius: var(--border-radius-pill);
    background: transparent;
    color: var(--color-yir-text-primary);
    cursor: pointer;
    transition:
      background-color var(--yir-t-quick) ease,
      border-color var(--yir-t-quick) ease;

    :global(svg) {
      inline-size: var(--ni-16);
      block-size: var(--ni-16);
    }

    &:focus-visible {
      outline: var(--ni-2) solid var(--color-yir-text-accent);
      outline-offset: var(--ni-2);
    }

    @include for-mouse {
      &:hover {
        border-color: transparent;
        background: var(--color-yir-surface-raised);
      }
    }
  }

  .yir-poster-trend-kind {
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--color-yir-text-accent);
  }

  .yir-poster-trend-title {
    margin: 0;
    font-family: var(--yir-font-display);
    font-size: clamp(var(--ni-32), 5cqi, var(--ni-64));
    line-height: 1;
    overflow-wrap: break-word;
  }

  .yir-poster-trend-caption {
    margin: 0;
    max-width: 48ch;
    font-size: var(--font-size-title);
    color: var(--color-yir-text-secondary);
  }

  // Phones: one swipeable row. Wide screens: big posters, at most two rows.
  .yir-poster-trend-posters {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: 42%;
    gap: var(--ni-12);
    margin: 0;
    padding: 0;
    list-style: none;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;

    li {
      min-width: 0;
      scroll-snap-align: start;
      animation: yir-trend-in calc(var(--yir-beat) * 6) var(--yir-ease)
        calc(var(--i) * var(--yir-beat) * 0.5) both;
    }

    li.is-seen .yir-poster-trend-art {
      box-shadow: 0 0 0 var(--ni-2) var(--color-yir-accent);
    }

    @container (min-width: 720px) {
      grid-auto-flow: row;
      grid-template-columns: repeat(var(--cols), minmax(0, var(--ni-200)));
      gap: var(--ni-20);
      overflow: visible;
    }
  }

  .yir-poster-trend-art {
    display: block;
    aspect-ratio: 2 / 3;
    border-radius: var(--border-radius-s);
    overflow: hidden;
    background: var(--color-yir-surface-chip);
    transition: opacity var(--yir-t-quick) ease;

    :global(img) {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  @keyframes yir-trend-in {
    from {
      opacity: 0;
      translate: calc(var(--dir, 1) * var(--ni-24)) 0;
    }
  }

  @include for-mouse {
    .yir-poster-trend-posters li:hover .yir-poster-trend-art {
      opacity: 1;
    }
  }

  .yir-poster-trend-pill {
    padding: var(--ni-4) var(--ni-10);
    border: var(--ni-1) solid var(--color-yir-separator);
    border-radius: var(--border-radius-xl);
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--color-yir-text-muted);

    &.is-seen {
      border-color: transparent;
      background: var(--color-yir-accent);
      color: var(--color-yir-background);
    }
  }

  // Page mode: the words and the stepper sit beside the posters so the whole
  // scene stays one screen tall.
  @media #{$page-mode} {
    @container (min-width: 900px) {
      .yir-trend-show {
        display: grid;
        grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
        align-items: center;
        gap: var(--ni-48);
      }

      .yir-trend-top {
        flex-direction: column;
        gap: clamp(var(--ni-16), 3svh, var(--ni-32));
      }

      .yir-poster-trend-title {
        font-size: clamp(var(--ni-32), min(4cqi, 7svh), var(--ni-64));
      }

      .yir-poster-trend-posters {
        grid-template-columns: repeat(var(--cols), minmax(0, var(--ni-200)));
        gap: clamp(var(--ni-12), 2svh, var(--ni-20));
      }
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .yir-poster-trend-art,
    .yir-trend-step::before {
      transition: none;
    }

    .yir-trend-head,
    .yir-poster-trend-posters li {
      animation: none;
    }
  }
</style>
