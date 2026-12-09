<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import type { UserHistory } from "$lib/features/auth/stores/useCurrentUserHistory";
  import { languageTag } from "$lib/features/i18n";
  import * as m from "$lib/features/i18n/messages";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import WatchlistAction from "$lib/sections/media-actions/watchlist/WatchlistAction.svelte";
  import { formatNumber } from "$lib/utils/format/formatNumber";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import { isSeenInYear } from "../editorial/isSeenInYear";
  import type { YirAward, YirAwardId, YirAwardStat } from "../extended/YirAward";
  import { tallyYirAwards } from "../extended/tallyYirAwards";
  import YirScene from "./YirScene.svelte";

  const {
    id,
    index,
    awards,
    history,
    year,
  }: {
    id: string;
    index: number;
    awards: ReadonlyArray<YirAward>;
    history: UserHistory | null;
    year: number;
  } = $props();

  const categoryLabel: Record<YirAwardId, () => string> = {
    "highest-rated-show": m.yir_2026_report_awards_cat_highest_rated_show,
    "highest-rated-movie": m.yir_2026_report_awards_cat_highest_rated_movie,
    "most-watched-show": m.yir_2026_report_awards_cat_most_watched_show,
    "most-watched-movie": m.yir_2026_report_awards_cat_most_watched_movie,
    "most-rewatched": m.yir_2026_report_awards_cat_most_rewatched,
    "most-divisive": m.yir_2026_report_awards_cat_most_divisive,
    "loved-anyway": m.yir_2026_report_awards_cat_loved_anyway,
    "most-binged": m.yir_2026_report_awards_cat_most_binged,
    "best-comeback": m.yir_2026_report_awards_cat_best_comeback,
    "most-anticipated": m.yir_2026_report_awards_cat_most_anticipated,
  };

  const formatOneDecimal = (value: number) =>
    new Intl.NumberFormat(languageTag(), {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    }).format(value);

  const statLine = (stat: YirAwardStat, season: number | null) => {
    switch (stat.kind) {
      case "rating":
        return m.yir_2026_report_awards_stat_rating({
          value: formatOneDecimal(stat.value),
        });
      case "watchers":
        return m.yir_2026_report_awards_stat_watchers({
          count: formatNumber(stat.value),
        });
      case "plays-per-watcher":
        return m.yir_2026_report_awards_stat_plays({
          count: formatOneDecimal(stat.value),
        });
      case "spread":
        return m.yir_2026_report_awards_stat_spread({
          value: formatOneDecimal(stat.value),
        });
      case "season-jump":
        return m.yir_2026_report_awards_stat_season_jump({
          season: formatNumber(season ?? 0),
          previous: formatOneDecimal(stat.previous),
          value: formatOneDecimal(stat.value),
        });
      case "anticipation":
        return m.yir_2026_report_awards_stat_anticipation({
          count: formatNumber(stat.value),
        });
    }
  };

  const href = (award: YirAward) =>
    award.winner.type === "movie"
      ? UrlBuilder.movie(award.winner.slug)
      : UrlBuilder.show(award.winner.slug);

  const seasonOf = (award: YirAward) =>
    award.winner.type === "show" ? award.winner.season : null;

  const isSeen = (award: YirAward) =>
    history ? isSeenInYear({ history, credit: award.winner, year }) : false;

  const tally = $derived(
    history ? tallyYirAwards({ history, awards, year }) : null,
  );

  const title = $derived(
    tally
      ? m.yir_2026_report_awards_tally({
        count: formatNumber(tally.seen),
        total: formatNumber(tally.total),
      })
      : m.yir_2026_report_awards_title(),
  );
</script>

<YirScene {id} {index} kicker={m.yir_2026_report_awards_kicker()} {title}>
  <ol class="yir-awards">
    {#each awards as award, position (award.id)}
      <li
        class="yir-award"
        data-reveal
        style:--d="calc(var(--yir-beat) * {position} * 0.5)"
      >
        <div class="yir-award-head">
          <span class="yir-award-category">{categoryLabel[award.id]()}</span>
          {#if award.isTvOnly}
            <span class="yir-award-tv">{m.yir_2026_report_awards_tv()}</span>
          {/if}
        </div>

        <Link href={href(award)} color="inherit">
          <span class="yir-award-art">
            <CrossOriginImage
              src={award.winner.poster}
              alt={award.winner.title}
            />
          </span>
        </Link>

        <div class="yir-award-body">
          <span class="yir-award-title">{award.winner.title}</span>
          <span class="yir-award-stat">
            {statLine(award.stat, seasonOf(award))}
          </span>
          {#if history}
            <!-- Nobody has seen next year's most anticipated yet, but it's the one to watchlist. -->
            {#if award.id !== "most-anticipated" && isSeen(award)}
              <span class="yir-award-pill is-seen">
                {m.yir_2024_trend_watched()}
              </span>
            {:else}
              <RenderFor audience="authenticated">
                <span class="yir-award-action">
                  {#if award.winner.type === "movie"}
                    <WatchlistAction
                      style="action"
                      size="small"
                      type="movie"
                      title={award.winner.title}
                      media={{ id: award.winner.id }}
                    />
                  {:else}
                    <WatchlistAction
                      style="action"
                      size="small"
                      type="show"
                      title={award.winner.title}
                      media={{ id: award.winner.id }}
                    />
                  {/if}
                </span>
              </RenderFor>
            {/if}
          {/if}
        </div>
      </li>
    {/each}
  </ol>
</YirScene>

<style lang="scss">
  $page-mode: "(hover: hover) and (pointer: fine) and (min-width: 1024px) and (min-height: 600px)";

  .yir-awards {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--ni-16);
    margin: 0;
    padding: 0;
    list-style: none;

    @container (min-width: 560px) {
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: var(--ni-20);
    }
  }

  .yir-award {
    display: grid;
    grid-template-columns: var(--ni-72) minmax(0, 1fr);
    grid-template-areas:
      "art head"
      "art body";
    grid-template-rows: auto 1fr;
    column-gap: var(--ni-16);
    row-gap: var(--ni-6);
    align-items: start;
    min-width: 0;
    padding-block-end: var(--ni-16);
    border-bottom: var(--ni-1) solid var(--color-yir-separator);

    > :global(a) {
      grid-area: art;
    }

    @container (min-width: 560px) {
      grid-template-columns: minmax(0, 1fr);
      grid-template-areas:
        "head"
        "art"
        "body";
      grid-template-rows: auto;
      row-gap: var(--ni-12);
      padding-block-end: 0;
      border-bottom: 0;
    }
  }

  .yir-award-head {
    grid-area: head;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--ni-8);
    min-width: 0;
  }

  .yir-award-category,
  .yir-award-tv {
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }

  .yir-award-category {
    color: var(--color-yir-text-accent);
  }

  .yir-award-tv {
    padding: var(--ni-2) var(--ni-6);
    border-radius: var(--border-radius-s);
    background: var(--color-yir-surface-chip);
    color: var(--color-yir-text-muted);
  }

  .yir-award-art {
    display: block;
    aspect-ratio: 2 / 3;
    border-radius: var(--border-radius-s);
    overflow: hidden;
    background: var(--color-yir-surface-chip);

    // A touch shorter on wide screens so both rows fit one page.
    @container (min-width: 1000px) {
      aspect-ratio: 5 / 7;
    }

    :global(img) {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .yir-award-body {
    grid-area: body;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--ni-4);
    min-width: 0;
  }

  .yir-award-title {
    font-family: var(--yir-font-display);
    font-size: var(--ni-20);
    line-height: 1.1;
    overflow-wrap: anywhere;
  }

  .yir-award-stat {
    font-size: var(--font-size-text-small);
    color: var(--color-yir-text-secondary);
  }

  .yir-award-action {
    margin-block-start: var(--ni-6);
  }

  .yir-award-pill {
    margin-block-start: var(--ni-6);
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

  // Page mode on screens too short for two rows of tall cards: four cards
  // across, three rows, each poster beside its words, sized by screen height.
  @media #{$page-mode} and (max-height: 1200px) {
    .yir-awards {
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: clamp(var(--ni-12), 2.5svh, var(--ni-24)) var(--ni-24);
    }

    .yir-award {
      --art-block-size: clamp(var(--ni-96), 16svh, 260px);

      grid-template-columns: calc(var(--art-block-size) * 2 / 3) minmax(0, 1fr);
      grid-template-areas:
        "art head"
        "art body";
      grid-template-rows: auto 1fr;
      row-gap: var(--ni-6);
      padding-block-end: 0;
      border-bottom: 0;
    }

    .yir-award-art {
      block-size: var(--art-block-size);
      aspect-ratio: 2 / 3;
    }
  }
</style>
