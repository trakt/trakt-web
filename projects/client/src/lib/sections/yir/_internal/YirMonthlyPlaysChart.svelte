<script lang="ts">
  import BarChart from "$lib/components/charts/BarChart.svelte";
  import { languageTag } from "$lib/features/i18n";
  import { m } from "$lib/paraglide/messages";
  import { toPluralMessage } from "$lib/utils/formatting/string/toPluralMessage.ts";
  import YirTooltip from "./YirTooltip.svelte";
  import { toYirMonthName } from "./toYirMonthName";

  const { data }: { data: number[] } = $props();

  const chartData = $derived.by(() => {
    const locale = languageTag();
    return data.map((value, index) => ({
      value,
      label: toYirMonthName({ month: index, locale, format: "short" }),
    }));
  });
</script>

<BarChart data={chartData}>
  {#snippet tooltip({ value, label })}
    <YirTooltip
      main="{value} {toPluralMessage(value, m.yir_unit_play, m.yir_unit_plays)}"
      sub={label}
    />
  {/snippet}
</BarChart>
