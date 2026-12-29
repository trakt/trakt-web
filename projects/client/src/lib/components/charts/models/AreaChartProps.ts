import type { Snippet } from 'svelte';
import type { VizPoint } from './VizPoint.ts';
import type { VizTooltipArgs } from './VizTooltipArgs.ts';

type AreaChartData = VizPoint;

export type TooltipArgs = VizTooltipArgs;

export type AreaChartProps = {
  data: AreaChartData[];
  tooltip?: Snippet<[TooltipArgs]>;
  /** Zero-based series slot driving color + hatch pattern via `--viz-*` tokens. */
  seriesIndex?: number;
  /** Accessible chart summary; rendered as a screen-reader figcaption. */
  label?: string;
  /** CSS height for the plot. Defaults to `var(--height-area-chart)`. */
  height?: string;
};
