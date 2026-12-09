<script lang="ts">
  import StatsBentoTile from "$lib/components/kpi/StatsBentoTile.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { PulseGraphItem } from "./models/PulseGraphItem";
  import type { PulseGraphType } from "./models/PulseGraphType";
  import PulseGraphPeakHours from "./PulseGraphPeakHours.svelte";
  import PulseGraphScreenTimeDaily from "./PulseGraphScreenTimeDaily.svelte";

  const { item }: { item: PulseGraphItem } = $props();

  const titles: Record<PulseGraphType, string> = {
    peakHours: m.header_stats_graph_peak(),
    screenTimeDaily: m.header_stats_graph_screen_time_daily(),
  };

  const title = $derived(titles[item.kind]);
</script>

{#snippet graph()}
  {#if item.isEmpty}
    <p class="graph-empty small secondary">{m.text_stats_no_screen_time()}</p>
  {:else if item.kind === "peakHours"}
    <PulseGraphPeakHours data={item.data} />
  {:else if item.kind === "screenTimeDaily"}
    <PulseGraphScreenTimeDaily data={item.data} />
  {/if}
{/snippet}

<StatsBentoTile span="full" chart={graph}>
  <p class="caption secondary">{title}</p>
</StatsBentoTile>

<style lang="scss">
  .graph-empty {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    margin: 0;
  }
</style>
