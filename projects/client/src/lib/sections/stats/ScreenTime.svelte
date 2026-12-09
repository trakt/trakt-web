<script lang="ts">
  import SectionList from "$lib/components/lists/section-list/SectionList.svelte";
  import SkeletonList from "$lib/components/lists/SkeletonList.svelte";
  import { useDiscover } from "$lib/features/filters/useDiscover.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import { sum } from "$lib/utils/number/sum.ts";
  import { profileDrawerNavigation } from "../profile/_internal/profileDrawerNavigation.ts";
  import PulseCell from "./_internal/PulseCell.svelte";
  import PulseGraph from "./_internal/PulseGraph.svelte";
  import { useWeeklyPulse } from "./_internal/useWeeklyPulse.ts";
  import { getDateRangeLabel } from "./_internal/utils/getDateRangeLabel.ts";

  const { buildScreenTimeDrawerLink } = profileDrawerNavigation();

  const { mode } = useDiscover();

  const { items, isLoading, dateRange } = $derived(
    useWeeklyPulse({ mode: $mode }),
  );

  const hasItems = $derived($items.length > 0);
  // A graph takes two card slots, a stat one.
  const slotCount = $derived(
    sum($items.map((entry) => (entry.type === "graph" ? 2 : 1))),
  );
</script>

{#if hasItems || $isLoading}
  <div class="trakt-screen-time" style:--pulse-slot-count={slotCount || null}>
    <SectionList
      id={{
        scope: "screen-time",
      }}
      items={$items}
      title={m.header_screen_time()}
      drilldown={{
        ...buildScreenTimeDrawerLink(),
        source: { id: "screen-time" },
        label: m.button_text_view_all(),
      }}
      --height-list="var(--height-pulse-list)"
    >
      {#snippet metaInfo()}
        <p class="tag secondary">
          {getDateRangeLabel(dateRange)}
        </p>
      {/snippet}

      {#snippet item(entry)}
        {#if entry.type === "stat"}
          <PulseCell
            value={entry.value}
            label={entry.label}
            tooltip={entry.tooltip}
            delta={entry.delta}
            deltaKind={entry.deltaKind}
            --width-bento-tile="var(--width-pulse-card)"
            --height-bento-tile="var(--height-pulse-card)"
            --kpi-delta-offset="auto"
          />
        {:else if entry.type === "graph"}
          <PulseGraph
            item={entry}
            --width-bento-tile="calc(2 * var(--width-pulse-card) + var(--list-gap))"
            --height-bento-tile="var(--height-pulse-card)"
          />
        {/if}
      {/snippet}

      {#snippet empty()}
        {#if $isLoading}
          <div class="trakt-pulse-skeleton-wrapper">
            <SkeletonList id="screen-time" variant="portrait" />
          </div>
        {/if}
      {/snippet}
    </SectionList>
  </div>
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  // The shared card width plans for as many slots as fit the row. A week
  // has fewer than that on a wide screen, which left an empty slot at the
  // end, so the cards are sized for whichever is smaller and fill the row.
  .trakt-screen-time {
    display: contents;

    --pulse-fitted-count: min(
      var(--pulse-item-count),
      var(--pulse-slot-count, var(--pulse-item-count))
    );

    @include dynamic-card-width(
      --width-pulse-card,
      var(--min-pulse-card-width),
      var(--pulse-fitted-count),
    );
  }

  .trakt-pulse-skeleton-wrapper {
    --width-portrait-card: var(--min-pulse-card-width);
    --height-portrait-card: var(--height-pulse-card);
    --height-portrait-card-cover: var(--height-pulse-card);
    --height-card-footer: 0px;

    :global(.trakt-skeleton-card-footer) {
      display: none;
    }
  }
</style>
