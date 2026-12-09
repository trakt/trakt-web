<script lang="ts">
  import LaurelIcon from "$lib/components/icons/LaurelIcon.svelte";
  import TrackIcon from "$lib/components/icons/TrackIcon.svelte";
  import MessageWithBold from "$lib/components/text/MessageWithBold.svelte";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import { languageTag } from "$lib/features/i18n";
  import * as m from "$lib/features/i18n/messages.ts";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import type { MediaEntry } from "$lib/requests/models/MediaEntry";
  import { toUserRating } from "$lib/utils/formatting/number/toUserRating";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import AwardTag from "../../awards/_internal/AwardTag.svelte";
  import { toNominationCount } from "../../awards/_internal/toNominationCount.ts";
  import SummaryHeaderSubline from "../../header-kit/SummaryHeaderSubline.svelte";
  import SummaryHeaderSectionHeader from "../../media/header/_internal/SummaryHeaderSectionHeader.svelte";
  import SummaryHeaderStripTabs from "../../media/header/_internal/SummaryHeaderStripTabs.svelte";
  import type { StripTab } from "../../media/header/_internal/StripTab.ts";
  import type { PersonHistoryRow } from "./models/PersonHistoryRow.ts";
  import type { PersonStripColumn } from "./models/PersonStripColumn.ts";
  import PersonStripRow from "./PersonStripRow.svelte";
  import type { PersonStrip } from "./usePersonStrip.ts";

  /*
    The person header's strip: Your history, Known for and Awards, built from
    the title page's strip pieces - its section header, subline and phone tabs
    - so both headers read as one family. Columns from tablet up, tabs on a
    phone. A column with nothing to say is not passed in, and the rest re-flow.
  */
  type StripLink = {
    href: string;
    noscroll?: boolean;
    replacestate?: boolean;
    label: string;
  };

  const {
    strip,
    columns,
    links,
  }: {
    strip: PersonStrip;
    columns: ReadonlyArray<PersonStripColumn>;
    links: Record<PersonStripColumn, StripLink>;
  } = $props();

  const toStars = (rating: number) =>
    m.text_person_rating_stars({ rating: toUserRating(rating, languageTag()) });

  function toHistoryDetail(row: PersonHistoryRow): string {
    if (row.state === "watchlisted") return m.text_person_on_watchlist();

    const watched = row.episodes
      ? m.tag_text_number_of_episodes({ count: row.episodes })
      : m.tag_text_watched();

    return [watched, row.rating ? toStars(row.rating) : null]
      .filter(Boolean)
      .join(" · ");
  }

  const toKnownForDetail = (media: MediaEntry) =>
    [media.title, media.year].filter(Boolean).join(" · ");

  const titles: Record<PersonStripColumn, () => string> = {
    history: m.header_strip_your_history,
    "known-for": m.header_strip_known_for,
    awards: m.header_awards,
  };

  const moreRoles = $derived.by(() => {
    const count = strip.roles - 1;
    if (count <= 0) return null;

    return count === 1
      ? m.text_person_more_roles_one()
      : m.text_person_more_roles_other({ count });
  });

  const wins = $derived.by(() => {
    if (strip.wins === 0) return null;

    return strip.wins === 1
      ? m.text_person_award_wins_one()
      : m.text_person_award_wins_other({ count: strip.wins });
  });

  const nominations = $derived(
    strip.nominations > 0 ? toNominationCount(strip.nominations) : null,
  );

  const tabs = $derived(
    columns.map(
      (column): StripTab => ({
        value: column,
        label: titles[column](),
        link: links[column],
      }),
    ),
  );
</script>

{#snippet poster(media: MediaEntry)}
  <span class="strip-poster">
    <CrossOriginImage src={media.poster.url.thumb} alt="" />
  </span>
{/snippet}

{#snippet historyMeta()}
  <SummaryHeaderSubline>
    <span class="history-meta">
      <MessageWithBold
        message={m.text_person_history_summary({
          watched: strip.watched.watched,
          total: strip.watched.total,
        })}
      />
      {#if strip.averageRating != null}
        <span aria-hidden="true">·</span>
        {m.text_person_history_average({
          rating: toUserRating(strip.averageRating, languageTag()),
        })}
      {/if}
    </span>
  </SummaryHeaderSubline>
{/snippet}

{#snippet historyRows()}
  <div class="strip-rows">
    {#each strip.history as row (row.key)}
      <PersonStripRow
        title={row.media.title}
        href={UrlBuilder.media(row.media.type, row.media.slug)}
      >
        {#snippet tile()}
          {@render poster(row.media)}
        {/snippet}

        {#if row.state === "watched"}
          <span class="detail-mark" aria-hidden="true"><TrackIcon /></span>
        {/if}
        <span class="ellipsis">{toHistoryDetail(row)}</span>
      </PersonStripRow>
    {/each}
  </div>
{/snippet}

{#snippet knownForMeta()}
  <SummaryHeaderSubline lead={strip.knownFor.at(0)?.role} rest={moreRoles} />
{/snippet}

{#snippet knownForRows()}
  <div class="strip-rows">
    {#each strip.knownFor as row (row.key)}
      <PersonStripRow
        title={row.role}
        href={UrlBuilder.media(row.media.type, row.media.slug)}
      >
        {#snippet tile()}
          {@render poster(row.media)}
        {/snippet}

        <span class="ellipsis">{toKnownForDetail(row.media)}</span>
      </PersonStripRow>
    {/each}
  </div>
{/snippet}

{#snippet awardsMeta()}
  <SummaryHeaderSubline lead={wins ?? nominations} rest={wins ? nominations : null} />
{/snippet}

{#snippet awardsRows()}
  <div class="strip-rows">
    {#each strip.awards as award (award.key)}
      <PersonStripRow title={award.ceremony}>
        {#snippet tile()}
          <span
            class="strip-laurel"
            data-outcome={award.isWin ? "won" : "nominated"}
            aria-hidden="true"
          >
            <LaurelIcon />
          </span>
        {/snippet}

        {#if award.isWin}
          <AwardTag won variant="inline" />
        {/if}
        <span class="ellipsis">
          {[
            award.category,
            award.isWin ? award.title : m.text_award_nominated(),
          ]
            .filter(Boolean)
            .join(" · ")}
        </span>
      </PersonStripRow>
    {/each}
  </div>
{/snippet}

{#snippet meta(column: string)}
  {#if column === "history"}
    {@render historyMeta()}
  {:else if column === "known-for"}
    {@render knownForMeta()}
  {:else if column === "awards"}
    {@render awardsMeta()}
  {/if}
{/snippet}

{#snippet rows(column: string)}
  {#if column === "history"}
    {@render historyRows()}
  {:else if column === "known-for"}
    {@render knownForRows()}
  {:else if column === "awards"}
    {@render awardsRows()}
  {/if}
{/snippet}

{#snippet panel(column: string)}
  <div class="strip-column">
    {@render meta(column)}
    {@render rows(column)}
  </div>
{/snippet}

{#if columns.length > 0}
  <div class="trakt-person-strip">
    <RenderFor audience="all" device={["desktop", "tablet-lg"]}>
      <div class="strip-columns" style="--strip-count: {columns.length}">
        {#each columns as column (column)}
          <div class="strip-column">
            <div class="column-head">
              <SummaryHeaderSectionHeader
                title={titles[column]()}
                drilldown={links[column]}
              />
              {@render meta(column)}
            </div>
            {@render rows(column)}
          </div>
        {/each}
      </div>
    </RenderFor>

    <RenderFor audience="all" device={["mobile", "tablet-sm"]}>
      <SummaryHeaderStripTabs {tabs} initial="history" {panel} />
    </RenderFor>
  </div>
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-person-strip {
    width: 100%;

    /* The composition centres; the data does not. */
    text-align: start;

    /* A poster tile needs the taller row: 40x56, on the strip's own tokens. */
    --summary-header-row-height: var(--ni-56);
    --summary-header-row-gap: var(--ni-12);
    --summary-header-tile: var(--ni-40);
  }

  /*
    Equal columns, so every header, meta line and row starts on the same
    line whatever each column holds. Fewer columns keep their width and the
    row re-centres.
  */
  .strip-columns {
    --strip-gap: var(--ni-32);

    display: grid;
    grid-template-columns: repeat(var(--strip-count), minmax(0, 1fr));
    gap: var(--strip-gap);

    max-width: calc(
      var(--strip-count) * (var(--ni-920) + var(--ni-40) - 2 * var(--strip-gap)) /
        3 + (var(--strip-count) - 1) * var(--strip-gap)
    );
    margin-inline: auto;

    @include for-tablet-lg {
      --strip-gap: var(--ni-28);
    }
  }

  .strip-column {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--ni-16);

    min-width: 0;
  }

  .column-head {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--ni-4);

    min-width: 0;
    max-width: 100%;
  }

  .strip-rows {
    display: flex;
    flex-direction: column;
    gap: var(--summary-header-row-gap);

    width: 100%;
    min-width: 0;
  }

  .history-meta {
    display: inline-flex;
    align-items: center;
    gap: var(--gap-xxs);

    font-size: var(--font-size-text-small);
    color: var(--color-text-quiet);
    white-space: nowrap;

    :global(b) {
      font-weight: 600;
      color: var(--color-text-primary);
    }

    :global(span) {
      font-size: inherit;
    }
  }

  .strip-poster {
    display: block;

    width: var(--summary-header-tile);
    height: var(--summary-header-row-height);

    overflow: hidden;
    border-radius: var(--ni-6);
    background-color: color-mix(
      in srgb,
      var(--color-foreground) 8%,
      transparent
    );

    :global(img) {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .detail-mark {
    display: inline-flex;
    flex: none;

    :global(svg) {
      width: var(--ni-12);
      height: var(--ni-12);
    }
  }

  .strip-laurel {
    display: inline-flex;

    color: var(--yellow-400);

    &[data-outcome="nominated"] {
      opacity: 0.45;
    }

    :global(svg) {
      width: var(--ni-24);
      height: var(--ni-24);
    }
  }
</style>
