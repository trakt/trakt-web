<script lang="ts">
  import type { SliderRange } from "$lib/components/slider/models/SliderRange";
  import Slider from "$lib/components/slider/Slider.svelte";
  import { useMotionDuration } from "$lib/stores/css/useMotionDuration.ts";
  import { time } from "$lib/utils/timing/time.ts";
  import { slide } from "svelte/transition";
  import SliderValue from "./SliderValue.svelte";
  import type { SliderFieldProps } from "./SliderFieldProps.ts";

  const {
    label,
    range,
    value,
    step,
    ticks,
    formatLabel,
    disabled = false,
    onCommit,
    onChange,
    isHeadless = false,
  }: SliderFieldProps = $props();

  const motionDuration = useMotionDuration();

  let labelValue = $derived<SliderRange>({ min: value.min, max: value.max });

  const onChangeHandler = (next: SliderRange) => {
    labelValue = next;
    onChange?.(next);
  };
</script>

<div class="trakt-slider-field">
  {#if !isHeadless}
    <div
      class="slider-field-head"
      transition:slide={{ duration: $motionDuration(time.seconds(0.15)) }}
    >
      {#if label}
        <span
          class="secondary ellipsis"
          aria-hidden={formatLabel != null}
          >{label}</span
        >
      {/if}
      <SliderValue
        value={labelValue}
        {range}
        formatter={ticks?.formatter}
        isHidden={formatLabel != null}
      />
    </div>
  {/if}
  {#if formatLabel}
    <span class="slider-field-description">{formatLabel(labelValue)}</span>
  {/if}
  <Slider
    {range}
    {value}
    {step}
    {ticks}
    onChange={onChangeHandler}
    {onCommit}
    {disabled}
  />
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-slider-field {
    width: 100%;

    display: flex;
    flex-direction: column;
    gap: 0;

    box-sizing: border-box;
    padding-block: 0 calc(var(--gap-xs) + var(--ni-16));
    padding-inline: var(--gap-xxs);

    .slider-field-description {
      @include visually-hidden;
    }

    .slider-field-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--gap-s);

      min-height: var(--ni-32);
    }
  }
</style>
