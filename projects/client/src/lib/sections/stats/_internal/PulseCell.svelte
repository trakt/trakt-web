<script lang="ts">
  import KpiTile from "$lib/components/kpi/KpiTile.svelte";
  import StatsBentoTile from "$lib/components/kpi/StatsBentoTile.svelte";
  import type { PulseDeltaKind } from "./models/PulseDeltaKind";
  import PulseDeltaTag from "./PulseDeltaTag.svelte";
  import { splitDuration } from "./utils/splitDuration.ts";

  type PulseCellProps = {
    value: string;
    label: string;
    tooltip: string;
    delta: number;
    deltaKind: PulseDeltaKind;
    span?: "half" | "full";
    size?: "normal" | "large";
  };

  const {
    value: originalValue,
    label,
    tooltip,
    delta: deltaValue,
    deltaKind,
    span = "half",
    size = "normal",
  }: PulseCellProps = $props();

  const value = $derived(
    deltaKind === "time" ? splitDuration(originalValue) : [originalValue],
  );
</script>

<StatsBentoTile {span}>
  <KpiTile {label} {tooltip} {size} variant="figure">
    {#each value as part, index (index)}
      <span class="ellipsis">{part}</span>
    {/each}

    {#snippet delta()}
      <PulseDeltaTag delta={deltaValue} {deltaKind} />
    {/snippet}
  </KpiTile>
</StatsBentoTile>
