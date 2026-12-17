<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import * as m from "$lib/features/i18n/messages";
  import { languageTag } from "$lib/features/i18n";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import type { YirMostWatchedItem } from "$lib/requests/models/YirDetail";
  import { formatNumber } from "$lib/utils/format/formatNumber";
  import { toHumanDuration } from "$lib/utils/formatting/date/toHumanDuration";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import YirScene from "./YirScene.svelte";
  import YirPosterRail from "./YirPosterRail.svelte";

  const {
    id,
    index,
    type,
    items,
  }: {
    id: string;
    index: number;
    type: "shows" | "movies";
    items: ReadonlyArray<YirMostWatchedItem>;
  } = $props();

  const lead = $derived(items.at(0));
  const rest = $derived(items.slice(1));
  const url = (item: YirMostWatchedItem) =>
    UrlBuilder.media(item.entry.type, item.entry.slug);
</script>

<YirScene
  {id}
  {index}
  kicker={m.yir_label_most_watched({
    type: type === "shows" ? m.yir_unit_shows() : m.yir_unit_movies(),
  })}
  title={type === "shows"
    ? m.yir_2024_most_watched_shows()
    : m.yir_2024_most_watched_movies()}
>
  <div class="yir-top-board">
  {#if lead}
    <Link href={url(lead)} color="inherit">
      <article class="yir-top-lead" data-reveal style:--d="calc(var(--yir-beat) * 2)">
        <div class="yir-top-cover">
          <CrossOriginImage src={lead.entry.cover.url.medium} alt="" />
        </div>
        <span class="yir-top-rank is-lead" aria-hidden="true">1</span>
        <div class="yir-top-lead-copy">
          <span data-hover-line class="yir-top-lead-title">{lead.entry.title}</span>
          <dl>
            <div>
              <dt>{m.yir_2024_plays_label()}</dt>
              <dd>{formatNumber(lead.plays)}</dd>
            </div>
            <div>
              <dt>{m.yir_2024_time_watched_label()}</dt>
              <dd>{toHumanDuration({ minutes: lead.minutes }, languageTag())}</dd>
            </div>
          </dl>
        </div>
      </article>
    </Link>
  {/if}

  {#if rest.length > 0}
    <YirPosterRail
      id="{id}-rail"
      items={rest.map((item) => ({
        key: item.entry.key,
        href: url(item),
        posterUrl: item.entry.poster.url.medium,
        title: item.entry.title,
      }))}
      startRank={2}
    >
      {#snippet meta(position)}
        <span class="yir-top-time">
          {toHumanDuration({ minutes: rest[position]?.minutes ?? 0 }, languageTag())}
        </span>
      {/snippet}
    </YirPosterRail>
  {/if}
  </div>
</YirScene>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .yir-top-board {
    display: contents;
  }

  @include for-mouse {
    @include for-desktop {
      .yir-top-board {
        display: grid;
        grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
        align-items: start;
        gap: var(--ni-48);

        :global(.rail-list) {
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: var(--ni-16);
          padding-block-start: 0;
        }

        :global(.rail-list .rail-poster .rail-rank) {
          font-size: clamp(var(--ni-32), 30cqi, var(--ni-80));
          -webkit-text-stroke-width: var(--ni-6);
        }
      }

      .yir-top-board .yir-top-cover {
        aspect-ratio: 3 / 2;
      }

      .yir-top-board .yir-top-rank.is-lead {
        font-size: clamp(var(--ni-40), 7vh, var(--ni-72));
      }

      .yir-top-board .yir-top-lead-title {
        font-size: clamp(var(--ni-32), 6vh, var(--ni-56));
      }
    }
  }

  .yir-top-lead {
    position: relative;
    display: grid;
    gap: var(--ni-24);
  }

  .yir-top-cover {
    position: relative;
    aspect-ratio: 2.39 / 1;
    border-radius: var(--border-radius-m);
    overflow: hidden;
    background: var(--color-yir-surface-chip);

    @media (max-width: 40rem) {
      aspect-ratio: 16 / 10;
    }

    :global(img) {
      position: absolute;
      inset: 0;
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .yir-top-rank {
    font-family: var(--yir-font-display);
    line-height: 1;
    font-variant-numeric: tabular-nums;

    &.is-lead {
      position: absolute;
      inset-block-start: 0;
      inset-inline-start: 0;
      display: grid;
      place-items: center;
      min-inline-size: 1.4em;
      padding: 0.16em 0.34em 0.1em;
      font-size: clamp(var(--ni-40), 7vw, var(--ni-96));
      background: var(--color-yir-badge-background);
      border-start-start-radius: var(--border-radius-m);
      border-end-end-radius: var(--border-radius-m);
    }
  }

  :global(.trakt-link) .yir-top-rank {
    color: var(--color-yir-badge-foreground);
  }

  .yir-top-lead-copy {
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

  .yir-top-lead-title {
    font-family: var(--yir-font-display);
    font-size: clamp(var(--ni-40), 6vw, var(--ni-80));
    line-height: 0.95;
  }

  .yir-top-time {
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    color: var(--color-yir-text-muted);
  }

  .yir-top-rank.is-lead {
    transition:
      opacity calc(var(--yir-beat) * 9) ease calc(var(--yir-beat) * 5),
      translate calc(var(--yir-beat) * 9) var(--yir-ease) calc(var(--yir-beat) * 5),
      scale calc(var(--yir-beat) * 9) var(--yir-ease) calc(var(--yir-beat) * 5);
  }

  :global(.trakt-yir-scene:not(.is-in)) .yir-top-rank.is-lead {
    opacity: 0;
    translate: -0.2em 0;
    scale: 0.85;
  }

  .yir-top-cover :global(img),
  .yir-top-rank {
    transition:
      scale calc(var(--yir-beat) * 14) var(--yir-ease),
      color calc(var(--yir-beat) * 3) ease;
  }

  @media (hover: hover) {
    .yir-top-lead:hover .yir-top-cover :global(img) {
      scale: 1.04;
    }

  }

  @media (prefers-reduced-motion: reduce) {
    .yir-top-rank.is-lead,
    :global(.trakt-yir-scene:not(.is-in)) .yir-top-rank.is-lead {
      opacity: 1;
      translate: none;
      scale: none;
      transition: none;
    }
  }
</style>
