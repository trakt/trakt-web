<script lang="ts">
  import { isFullRange } from "$lib/components/slider/isFullRange";
  import { toSliderValueText } from "./_internal/toSliderValueText.ts";
  import type { SliderValueProps } from "./SliderValueProps.ts";

  const {
    value,
    range,
    formatter = String,
    isHidden = false,
  }: SliderValueProps = $props();

  const isDefault = $derived(isFullRange({ value, range }));

  const valueText = $derived(toSliderValueText({ value, range, formatter }));
</script>

<span
  class="trakt-slider-value"
  class:is-active={!isDefault}
  aria-hidden={isHidden}
>
  {valueText}
</span>

<style lang="scss">
  .trakt-slider-value {
    flex-shrink: 0;
    margin-inline-start: auto;

    color: var(--color-text-secondary);
    font-variant-numeric: tabular-nums;

    transition: color var(--transition-increment) ease-in-out;

    &.is-active {
      color: var(--color-text-primary);
    }
  }
</style>
