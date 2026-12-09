<script lang="ts">
  import SummaryHeaderBulletDot from "../../../header-kit/SummaryHeaderBulletDot.svelte";
  import type { InsightsTab } from "../../../sentiment/models/InsightsTab.ts";
  import type { InsightSignals } from "./InsightSignals.ts";
  import InsightSignalRow from "./InsightSignalRow.svelte";

  /*
    The Insights column's body: the signal rows, then the facts that fill the
    rest of the column's three slots. The rules for which of the two appears,
    and how many facts, live in `toInsightSignals`; this only lays them out.

    Each fact dot wears the colour of whatever the facts speak for - the
    verdict, the match tier or the reality check - so a bullet is never a
    stranger to the row above it. Under signal rows the dots sit on the
    rings' centre line and the text on the titles' edge.
  */
  const {
    insights,
    buildTabLink,
  }: {
    insights: InsightSignals;
    buildTabLink: (tab: InsightsTab) => string;
  } = $props();
</script>

<div class="trakt-summary-header-insights">
  {#if insights.signals.length > 0}
    <div class="insight-rows">
      {#each insights.signals as signal (signal.key)}
        <InsightSignalRow {signal} href={buildTabLink(signal.tab)} />
      {/each}
    </div>
  {/if}

  {#if insights.facts.length > 0}
    <ul class="insight-facts" style:--summary-header-bullet-color={insights.factColor}>
      {#each insights.facts as fact (fact)}
        <li>
          <SummaryHeaderBulletDot />
          <span class="fact-text" dir="auto">{fact}</span>
        </li>
      {/each}
    </ul>
  {/if}
</div>

<style lang="scss">
  .trakt-summary-header-insights {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: var(--summary-header-row-gap, var(--ni-12));

    width: 100%;
    min-width: 0;
  }

  .insight-rows {
    display: flex;
    flex-direction: column;
    gap: var(--summary-header-row-gap, var(--ni-12));
  }

  .insight-facts {
    display: flex;
    flex-direction: column;
    gap: var(--summary-header-row-gap, var(--ni-12));

    margin: 0;
    padding: 0;
    list-style: none;

    li {
      display: flex;
      align-items: flex-start;
      /* The marker box is only as wide as the dot: this gap is the whole
         separation between the two. */
      gap: var(--ni-10);
    }
  }

  .insight-rows + .insight-facts li {
    gap: var(--ni-12);

    :global(.trakt-summary-header-bullet-dot) {
      width: var(--summary-header-tile, var(--ni-44));
    }
  }

  .fact-text {
    /* API text keeps its own direction; its lines still align with the page. */
    text-align: -webkit-match-parent;
    text-align: match-parent;

    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
    line-clamp: 3;
    overflow: hidden;

    font-size: var(--font-size-text);
    line-height: var(--ni-20);
    color: var(--color-text-primary);
    text-wrap: pretty;
  }
</style>
