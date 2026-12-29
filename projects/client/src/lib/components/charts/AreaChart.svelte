<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
  import LineChart from "./LineChart.svelte";
  import type { AreaChartProps } from "./models/AreaChartProps.ts";

  // Compose, don't fork: an area chart is a LineChart with the floor filled in.
  const {
    data,
    tooltip,
    seriesIndex = 0,
    label = m.chart_label_area_chart(),
    height = "var(--height-area-chart)",
  }: AreaChartProps = $props();
</script>

<LineChart {data} {tooltip} {seriesIndex} {label} {height} showArea />
