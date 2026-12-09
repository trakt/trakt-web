<script lang="ts">
  import Drawer from "$lib/components/drawer/Drawer.svelte";
  import { useDiscover } from "$lib/features/filters/useDiscover.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import PulseCell from "$lib/sections/stats/_internal/PulseCell.svelte";
  import PulseGraph from "$lib/sections/stats/_internal/PulseGraph.svelte";
  import { useWeeklyPulse } from "$lib/sections/stats/_internal/useWeeklyPulse";
  import { fade } from "svelte/transition";
  import { getDateRangeLabel } from "./_internal/utils/getDateRangeLabel";

  const { onClose }: { onClose: () => void } = $props();

  const { mode } = useDiscover();
  const { items, dateRange } = $derived(useWeeklyPulse({ mode: $mode }));

  /*
    The stats drawers' bento: the week's hours lead, full width, then the
    day-by-day bars; the rest pair up, and peak hours closes the drawer.
  */
  const LEAD_STAT = "screenTimeTotal";

  const graphs = $derived($items.filter((e) => e.type === "graph"));
  const stats = $derived($items.filter((e) => e.type === "stat"));
  const lead = $derived(stats.filter((e) => e.key === LEAD_STAT));
  const rest = $derived(stats.filter((e) => e.key !== LEAD_STAT));
  const daily = $derived(graphs.filter((e) => e.kind === "screenTimeDaily"));
  const otherGraphs = $derived(
    graphs.filter((e) => e.kind !== "screenTimeDaily"),
  );

  let isOpen = $state(false);
</script>

{#snippet metaInfo()}
  <p class="secondary ellipsis">{getDateRangeLabel(dateRange)}</p>
{/snippet}

<Drawer
  {onClose}
  onOpened={() => (isOpen = true)}
  title={m.header_screen_time()}
  size="tall"
  {metaInfo}
>
  {#if isOpen}
    <div class="screen-time-bento" transition:fade={{ duration: 150 }}>
      {#each lead as entry (entry.key)}
        <PulseCell
          span="full"
          size="large"
          value={entry.value}
          label={entry.label}
          tooltip={entry.tooltip}
          delta={entry.delta}
          deltaKind={entry.deltaKind}
        />
      {/each}

      {#each daily as entry (entry.key)}
        <PulseGraph item={entry} />
      {/each}

      {#each rest as entry, index (entry.key)}
        <PulseCell
          span={rest.length % 2 === 1 && index === rest.length - 1
            ? "full"
            : "half"}
          value={entry.value}
          label={entry.label}
          tooltip={entry.tooltip}
          delta={entry.delta}
          deltaKind={entry.deltaKind}
        />
      {/each}

      {#each otherGraphs as entry (entry.key)}
        <PulseGraph item={entry} />
      {/each}
    </div>
  {/if}
</Drawer>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  /* The same grid the This Month and Lifetime drawers lay their tiles on. */
  .screen-time-bento {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--ni-8);
  }
</style>
