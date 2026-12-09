<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent";
  import { useTrack } from "$lib/features/analytics/useTrack";
  import { languageTag } from "$lib/features/i18n";
  import * as m from "$lib/features/i18n/messages";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import { toPluralMessage } from "$lib/utils/formatting/string/toPluralMessage.ts";
  import { formatNumber } from "$lib/utils/format/formatNumber";
  import { toHumanShortDate } from "$lib/utils/formatting/date/toHumanShortDate";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import type { YirComingBackShow } from "../extended/YirComingBackShow";
  import YirScene from "./YirScene.svelte";

  const DAY_MS = 86_400_000;

  const {
    id,
    index,
    shows,
  }: {
    id: string;
    index: number;
    shows: ReadonlyArray<YirComingBackShow>;
  } = $props();

  const { track } = useTrack(AnalyticsEvent.YirResume);
  const trackResume = () => track({ scene: "coming-back" });

  const hero = $derived(shows.at(0));
  const rest = $derived(shows.slice(1));
  const hasDates = $derived(shows.some((show) => show.airDate !== null));

  const startOfDay = (date: Date) =>
    new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

  const daysUntil = (date: Date) =>
    Math.max(0, Math.round((startOfDay(date) - startOfDay(new Date())) / DAY_MS));

  const shortDate = (date: Date) => toHumanShortDate(date, languageTag());

  const plays = ({ plays }: YirComingBackShow) =>
    m.yir_2026_scene_coming_back_plays({
      plays: `${formatNumber(plays)} ${toPluralMessage(plays, m.yir_unit_play, m.yir_unit_plays)}`,
    });

  type Stat = { value: string; label: string };

  // The lead show's numbers, in the same layout as the most watched #1: when
  // it's back and how long until then, or that its date isn't out yet.
  const stats = ({ airDate, season, episode, plays }: YirComingBackShow): Stat[] => {
    if (airDate === null) {
      return [
        {
          value: m.yir_2026_scene_coming_back_tba_short(),
          label: m.yir_2026_scene_coming_back_return_label(),
        },
        { value: formatNumber(plays), label: m.yir_2024_plays_label() },
      ];
    }
    const when = {
      value: shortDate(airDate),
      label:
        episode === 1 && season !== null
          ? m.yir_2026_scene_coming_back_premiere_label({ season: formatNumber(season) })
          : m.yir_2026_scene_coming_back_next_label(),
    };
    const days = daysUntil(airDate);
    if (days === 0) return [when];
    return [
      when,
      {
        value: formatNumber(days),
        label: toPluralMessage(
          days,
          m.yir_2026_scene_coming_back_day_to_go,
          m.yir_2026_scene_coming_back_days_to_go,
        ),
      },
    ];
  };
</script>

{#if hero}
  <YirScene
    {id}
    {index}
    kicker={m.yir_2026_report_coming_back_kicker()}
    title={m.yir_2026_scene_coming_back_title()}
    lead={hasDates ? undefined : m.yir_2026_report_coming_back_note()}
  >
    <div class="yir-back">
      <Link
        href={UrlBuilder.show(hero.slug)}
        color="inherit"
        onclick={trackResume}
      >
        <article class="yir-back-hero" data-reveal style:--d="calc(var(--yir-beat) * 2)">
          <div class="yir-back-cover">
            <CrossOriginImage src={hero.artwork} alt="" />
          </div>
          <div class="yir-back-hero-copy">
            <span data-hover-line class="yir-back-hero-title">{hero.title}</span>
            <dl>
              {#each stats(hero) as { value, label } (label)}
                <div>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              {/each}
            </dl>
          </div>
        </article>
      </Link>

      {#if rest.length > 0}
        <div class="yir-back-also">
          <span class="yir-back-also-label" data-reveal style:--d="calc(var(--yir-beat) * 3)">
          {m.yir_2026_scene_coming_back_also()}
        </span>
          <ol class="yir-back-grid">
            {#each rest as show, position (show.key)}
              <li data-reveal style:--d="calc(var(--yir-beat) * ({position} * 0.6 + 4))">
                <Link
                  href={UrlBuilder.show(show.slug)}
                  color="inherit"
                  onclick={trackResume}
                >
                  <span class="yir-back-poster">
                    <CrossOriginImage src={show.poster} alt="" />
                    <span class="yir-back-chip" class:is-dated={show.airDate !== null}>
                      {show.airDate === null
                        ? m.yir_2026_scene_coming_back_tba()
                        : shortDate(show.airDate)}
                    </span>
                  </span>
                  <span data-hover-line class="yir-back-title">{show.title}</span>
                  <span class="yir-back-meta">{plays(show)}</span>
                </Link>
              </li>
            {/each}
          </ol>
        </div>
      {/if}
    </div>
  </YirScene>
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  $page-mode: "(hover: hover) and (pointer: fine) and (min-width: 1024px) and (min-height: 600px)";

  .yir-back {
    display: flex;
    flex-direction: column;
    gap: var(--ni-48);
    min-width: 0;

    // Wide screens: the lead show and the rest side by side, one page tall.
    @container (min-width: 900px) {
      display: grid;
      grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
      align-items: center;
    }
  }

  .yir-back-also {
    display: flex;
    flex-direction: column;
    gap: var(--ni-16);
    min-width: 0;
  }

  .yir-back-also-label {
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--color-yir-text-accent);
  }

  .yir-back-hero {
    display: grid;
    gap: var(--ni-24);
  }

  .yir-back-cover {
    position: relative;
    aspect-ratio: 16 / 9;
    border-radius: var(--border-radius-m);
    overflow: hidden;
    background: var(--color-yir-surface-chip);

    :global(img) {
      position: absolute;
      inset: 0;
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: scale calc(var(--yir-beat) * 14) var(--yir-ease);
    }
  }

  @media (hover: hover) {
    .yir-back-hero:hover .yir-back-cover :global(img) {
      scale: 1.04;
    }
  }

  .yir-back-hero-copy {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: var(--ni-24);

    dl {
      display: flex;
      gap: var(--ni-32);
      margin: 0;
    }

    div {
      display: flex;
      flex-direction: column-reverse;
    }

    dt {
      font-family: var(--yir-font-mono);
      font-size: var(--font-size-tag);
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--color-yir-text-muted);
    }

    dd {
      margin: 0;
      font-family: var(--yir-font-display);
      font-size: clamp(var(--ni-24), 3vw, var(--ni-40));
      color: var(--color-yir-accent);
    }
  }

  .yir-back-hero-title {
    width: fit-content;
    font-family: var(--yir-font-display);
    font-size: clamp(var(--ni-32), 5cqi, var(--ni-72));
    line-height: 0.95;
  }

  :global(.trakt-link) {
    .yir-back-hero-title,
    .yir-back-title {
      color: var(--color-yir-text-primary);
    }

    .yir-back-meta {
      color: var(--color-yir-text-muted);
    }

    .yir-back-chip {
      color: var(--color-yir-text-primary);

      &.is-dated {
        color: var(--color-yir-badge-foreground);
      }
    }
  }

  .yir-back-meta {
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
  }

  .yir-back-grid {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(var(--ni-144), 1fr);
    gap: var(--ni-24);
    margin: 0;
    padding: 0 0 var(--ni-8);
    list-style: none;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;

    li {
      scroll-snap-align: start;
      min-width: 0;
    }

    :global(a) {
      display: flex;
      flex-direction: column;
      gap: var(--ni-8);
    }

    // At most four follow the lead show: a row under it on tablets, a two by
    // two block beside it on wide screens.
    @include for-desktop {
      grid-auto-flow: row;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      overflow: visible;
    }

    @container (min-width: 900px) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: var(--ni-20);
    }
  }

  .yir-back-poster {
    position: relative;
    aspect-ratio: 2 / 3;
    margin-block-end: var(--ni-8);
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
      transition: transform var(--transition-increment) ease-out;
    }
  }

  @include for-mouse {
    .yir-back-grid li:hover .yir-back-poster :global(img) {
      transform: translateY(calc(-1 * var(--ni-6)));
    }
  }

  .yir-back-chip {
    position: absolute;
    inset-block-end: var(--ni-8);
    inset-inline-start: var(--ni-8);
    padding: var(--ni-4) var(--ni-8);
    border-radius: var(--border-radius-s);
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    background: var(--color-yir-title-chip-background);
    backdrop-filter: blur(var(--ni-8));

    &.is-dated {
      background: var(--color-yir-badge-background);
    }
  }

  .yir-back-title {
    width: fit-content;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-weight: 600;
    font-size: var(--font-size-text);
  }

  // Page mode: the cover and the posters follow the screen height so the
  // lead show and the rest stay on one page.
  @media #{$page-mode} {
    @container (min-width: 900px) {
      .yir-back {
        gap: var(--ni-32);
      }

      .yir-back-hero {
        gap: clamp(var(--ni-12), 2.5svh, var(--ni-24));
      }

      .yir-back-cover {
        inline-size: min(100%, 58svh);
      }

      .yir-back-also {
        gap: clamp(var(--ni-8), 1.6svh, var(--ni-16));
      }

      .yir-back-grid {
        grid-template-columns: repeat(2, minmax(0, 11.5svh));
        gap: clamp(var(--ni-12), 2svh, var(--ni-20));
        justify-content: start;
      }
    }
  }
</style>
