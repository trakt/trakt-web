<script lang="ts">
  import CaretRightIcon from "$lib/components/icons/CaretRightIcon.svelte";
  import LaurelIcon from "$lib/components/icons/LaurelIcon.svelte";
  import ListHeader from "$lib/components/lists/ListHeader.svelte";
  import type { ListDrilldownProps } from "$lib/components/lists/section-list/models/ListDrilldownProps";
  import Link from "$lib/components/link/Link.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import ListMetaInfo from "$lib/sections/components/ListMetaInfo.svelte";
  import { SummaryDrawers } from "$lib/sections/summary/SummaryDrawers.ts";
  import { SOURCE_PARAM } from "$lib/sections/summary/constants.ts";
  import { summaryDrawerNavigation } from "$lib/sections/summary/summaryDrawerNavigation.ts";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import AwardRow from "./_internal/AwardRow.svelte";
  import AwardSummaryLine from "./_internal/AwardSummaryLine.svelte";
  import { toAwardHighlights } from "./_internal/toAwardHighlights.ts";
  import { toAwardLabel } from "./_internal/toAwardLabel.ts";
  import { toAwardSummary } from "./_internal/toAwardSummary.ts";
  import { toAwardTally } from "./_internal/toAwardTally.ts";
  import type { AwardsTarget } from "./models/AwardsTarget.ts";
  import { useAwards } from "./useAwards.ts";

  /*
    The awards section for phones and tablets, where the masthead keeps only the
    kicker's tally. Phone: one summary line over the first three wins. Tablet:
    a column per winning ceremony on the masthead strip's grid. Desktop shows
    neither - the strip's glance and the drawer cover it there.
  */
  const { type, slug, title }: AwardsTarget & { title: string } = $props();

  const { groups } = useAwards(fromRune(() => ({ type, slug })));

  const highlights = $derived(toAwardHighlights($groups));
  const summaryTallies = $derived(toAwardSummary($groups));

  const { buildDrawerLink } = summaryDrawerNavigation();
  const drawerLink = $derived(
    buildDrawerLink(SummaryDrawers.Awards, { [SOURCE_PARAM]: "section" }),
  );
  const drilldown: ListDrilldownProps = $derived({
    ...drawerLink,
    source: { id: "awards" },
    label: m.button_label_view_awards({ title }),
  });

  function toWinsText(count: number) {
    return count === 1
      ? m.text_award_wins_one({ count })
      : m.text_award_wins_other({ count });
  }

  function toWonOfText({ wins, count }: { wins: number; count: number }) {
    return count === 1
      ? m.text_award_won_of_one({ wins, count })
      : m.text_award_won_of_other({ wins, count });
  }

  function toMoreWinsText(count: number) {
    return count === 1
      ? m.text_award_more_wins_one({ count })
      : m.text_award_more_wins_other({ count });
  }
</script>

{#snippet phoneMeta()}
  <ListMetaInfo>
    <AwardSummaryLine tallies={summaryTallies} isCompact />
  </ListMetaInfo>
{/snippet}

{#snippet winsBadge()}
  <span class="awards-total secondary">
    {toWinsText(highlights.totalWins)}
  </span>
{/snippet}

{#if highlights.totalWins > 0}
  <section class="trakt-awards-section" data-testid="awards-section">
    <div class="awards-phone">
      <ListHeader
        title={m.list_title_awards()}
        metaInfo={phoneMeta}
        {drilldown}
      />
      <ul class="awards-rows">
        {#each highlights.topWins as nomination (nomination.key)}
          <AwardRow {nomination} variant="title" />
        {/each}
      </ul>
    </div>

    <div class="awards-tablet">
      <ListHeader
        title={m.list_title_awards()}
        titleBadge={winsBadge}
        {drilldown}
      />
      <div class="awards-grid">
        {#each highlights.columns as column (column.group.id)}
          {@const label = toAwardLabel(toAwardTally(column.group))}
          <div class="awards-column">
            <div class="column-head">
              <span class="column-tile" aria-hidden="true">
                <LaurelIcon />
              </span>
              <div class="column-title">
                <span class="column-name bold ellipsis">
                  {label.count == null
                    ? label.text
                    : `${label.count} ${label.text}`}
                </span>
                <span class="column-caption secondary small ellipsis">
                  {toWonOfText({
                    wins: column.group.wins,
                    count: column.group.nominations,
                  })}
                </span>
              </div>
            </div>

            <ul class="awards-rows">
              {#each column.wins as nomination (nomination.key)}
                <AwardRow {nomination} variant="title" marker="dot" />
              {/each}
            </ul>

            {#if column.moreWins > 0}
              <Link
                href={drawerLink.href}
                noscroll={drawerLink.noscroll}
                replacestate={drawerLink.replacestate}
                color="inherit"
                underline="none"
                label={m.button_label_view_awards({ title })}
              >
                <span class="column-more secondary small">
                  {toMoreWinsText(column.moreWins)}
                  <span class="more-caret" aria-hidden="true">
                    <CaretRightIcon />
                  </span>
                </span>
              </Link>
            {/if}
          </div>
        {/each}
      </div>
    </div>
  </section>
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-awards-section {
    display: none;

    @include for-tablet-lg-and-below {
      display: block;
    }
  }

  .awards-phone,
  .awards-tablet {
    display: none;
    flex-direction: column;
    gap: var(--gap-s);
  }

  .awards-phone {
    @include for-tablet-sm-and-below {
      display: flex;
    }
  }

  .awards-tablet {
    @include for-tablet-lg {
      display: flex;
    }
  }

  .awards-rows {
    display: flex;
    flex-direction: column;

    margin: 0;
    padding: 0;
    list-style: none;
  }

  .awards-phone .awards-rows {
    padding-inline: var(--layout-distance-side);
  }

  .awards-total {
    font-size: var(--font-size-text);
    font-weight: 400;
  }

  .awards-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--ni-28);

    padding-inline: var(--layout-distance-side);
  }

  .awards-column {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xs);
    min-width: 0;
  }

  .column-head {
    display: flex;
    align-items: center;
    gap: var(--gap-s);
    min-width: 0;
  }

  .column-tile {
    display: grid;
    place-items: center;
    flex: none;

    width: var(--ni-40);
    height: var(--ni-40);

    color: var(--color-award-gold);

    :global(svg) {
      width: var(--ni-24);
      height: var(--ni-24);
    }
  }

  .column-title {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }

  .column-more {
    display: inline-flex;
    align-items: center;
    gap: var(--gap-micro);

    min-height: var(--ni-44);

    .more-caret {
      display: inline-flex;

      :global(svg) {
        width: var(--ni-16);
        height: var(--ni-16);
      }
    }
  }
</style>
