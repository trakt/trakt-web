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
  import YirRankBadge from "./YirRankBadge.svelte";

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
        <div class="yir-top-figure">
          <div class="yir-top-cover">
            <CrossOriginImage src={lead.entry.cover.url.medium} alt="" />
          </div>
          <YirRankBadge rank={1} size="large" />
        </div>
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
      :global(:where([data-yir-paged])) .yir-top-board {
        display: grid;
        grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
        align-items: start;
        gap: var(--ni-48);

        :global(.rail-list) {
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: var(--ni-16);
          padding-block-start: 0;
        }
      }

      :global(:where([data-yir-paged])) .yir-top-board .yir-top-cover {
        aspect-ratio: 3 / 2;
      }

      :global(:where([data-yir-paged])) .yir-top-board .yir-top-lead-title {
        font-size: clamp(var(--ni-32), 6vh, var(--ni-56));
      }
    }
  }

  .yir-top-lead {
    position: relative;
    display: grid;
    gap: var(--ni-24);
  }

  .yir-top-figure {
    position: relative;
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

  .yir-top-cover :global(img) {
    transition: scale calc(var(--yir-beat) * 14) var(--yir-ease);
  }

  @media (hover: hover) {
    .yir-top-lead:hover .yir-top-cover :global(img) {
      scale: 1.04;
    }

  }

</style>
