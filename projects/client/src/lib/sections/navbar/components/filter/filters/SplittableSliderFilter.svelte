<script lang="ts">
  import CaretRightIcon from "$lib/components/icons/CaretRightIcon.svelte";
  import Popover from "$lib/components/popover/Popover.svelte";
  import type { SliderRange } from "$lib/components/slider/models/SliderRange.ts";
  import type { AdvancedSliderFilter } from "$lib/features/filters/models/Filter.ts";
  import { FilterMode } from "$lib/features/filters/models/FilterMode.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import { useParameters } from "$lib/features/parameters/useParameters.ts";
  import { useMotionDuration } from "$lib/stores/css/useMotionDuration.ts";
  import { time } from "$lib/utils/timing/time.ts";
  import { untrack } from "svelte";
  import { fade } from "svelte/transition";
  import FilterSection from "../FilterSection.svelte";
  import { isLinkedRange } from "./_internal/isLinkedRange.ts";
  import { toSliderValueText } from "./_internal/toSliderValueText.ts";
  import FilterGroup from "./FilterGroup.svelte";
  import SliderFilter from "./SliderFilter.svelte";
  import SliderValue from "./SliderValue.svelte";

  const { filter }: { filter: AdvancedSliderFilter } = $props();

  const { search } = useParameters();
  const motionDuration = useMotionDuration();

  const additionalKeys = $derived(filter.advanced.additionalKeys ?? []);
  const splitKeys = $derived(
    additionalKeys.flatMap(({ key, split }) => (split ? [{ key, split }] : [])),
  );

  const isLinked = $derived(
    isLinkedRange({ params: $search, key: filter.key, additionalKeys }),
  );

  let isExpanded = $state(untrack(() => !isLinked));
  const hasSummary = $derived(!isExpanded && !isLinked);

  const toRange = (raw: string | null): SliderRange | null => {
    if (!raw) return null;

    const [min = NaN, max = NaN] = raw.split("-").map(Number);
    return { min, max };
  };

  let headValue = $derived(
    toRange($search.get(filter.key)) ?? filter.advanced.range,
  );

  const chips = $derived(
    [
      ...(filter.advanced.split
        ? [{ key: filter.key, split: filter.advanced.split }]
        : []),
      ...splitKeys,
    ].flatMap(({ key, split }) => {
      const value = toRange($search.get(key));
      if (!value) return [];

      return [
        {
          key,
          label: split.label(),
          icon: split.icon,
          split,
          text: toSliderValueText({
            value,
            range: split.range,
            formatter: split.ticks?.formatter,
          }),
        },
      ];
    }),
  );

  const duration = $derived($motionDuration(time.seconds(0.15)));

  let height = $state(0);
</script>

{#snippet sectionAction()}
  <button
    type="button"
    class="splittable-slider-toggle"
    aria-label={isExpanded
      ? m.button_label_collapse_rating_sources()
      : m.button_label_expand_rating_sources()}
    aria-expanded={isExpanded}
    onclick={() => (isExpanded = !isExpanded)}
  >
    <span class="splittable-slider-caret" class:is-open={isExpanded}>
      <CaretRightIcon />
    </span>
  </button>
  {#if !isExpanded && isLinked}
    <span class="splittable-slider-value" transition:fade={{ duration }}>
      <SliderValue
        value={headValue}
        range={filter.advanced.range}
        formatter={filter.advanced.ticks?.formatter}
        isHidden
      />
    </span>
  {/if}
{/snippet}

{#if filter.advanced.split}
  <FilterSection title={filter.advanced.label?.() ?? ""} action={sectionAction}>
    <FilterGroup>
      <div
        class="splittable-slider-resizer"
        style:--resizer-height={height ? `${height}px` : undefined}
      >
        <div class="splittable-slider-content" bind:clientHeight={height}>
          {#if hasSummary}
            <div class="splittable-slider-chips" in:fade={{ duration }}>
              {#each chips as chip (chip.key)}
                {#snippet panel()}
                  <div class="splittable-slider-popover">
                    <SliderFilter
                      key={chip.key}
                      sliderOptions={chip.split}
                      mode={FilterMode.Advanced}
                    />
                  </div>
                {/snippet}

                <Popover content={panel}>
                  <span class="splittable-slider-chip">
                    <span class="chip-label">{chip.label}</span>
                    <chip.icon />
                    <span class="chip-value">{chip.text}</span>
                  </span>
                </Popover>
              {/each}
            </div>
          {:else}
            <SliderFilter
              key={filter.key}
              sliderOptions={isExpanded
                ? filter.advanced.split
                : filter.advanced}
              mode={FilterMode.Advanced}
              additionalKeys={isExpanded ? [] : additionalKeys}
              isHeadless={!isExpanded}
              onChange={(next) => (headValue = next)}
            />
            {#if isExpanded}
              {#each splitKeys as { key, split } (key)}
                <div in:fade={{ duration }}>
                  <SliderFilter
                    {key}
                    sliderOptions={split}
                    mode={FilterMode.Advanced}
                  />
                </div>
              {/each}
            {/if}
          {/if}
        </div>
      </div>
    </FilterGroup>
  </FilterSection>
{:else}
  <SliderFilter
    key={filter.key}
    sliderOptions={filter.advanced}
    mode={FilterMode.Advanced}
    {additionalKeys}
  />
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  @include icon-button-box(".splittable-slider-toggle");
  @include icon-button-ghost(".splittable-slider-toggle", scale(0.92));

  .splittable-slider-toggle {
    display: inline-flex;
    align-items: center;
    justify-content: center;

    width: var(--ni-24);
    height: var(--ni-24);
    margin-block: calc(-1 * var(--ni-4));
    padding: 0;

    border: none;
    color: var(--color-text-secondary);

    :global(svg) {
      width: var(--ni-12);
      height: var(--ni-12);
    }
  }

  .splittable-slider-value {
    display: flex;
    margin-inline-start: auto;
    padding-inline-end: var(--ni-16);
  }

  .splittable-slider-caret {
    display: inline-flex;

    transform: rotate(90deg);
    transition: transform var(--transition-increment) ease-in-out;

    &.is-open {
      transform: rotate(-90deg);
    }

    &:dir(rtl) {
      transform: rotate(-90deg);

      &.is-open {
        transform: rotate(90deg);
      }
    }
  }

  .splittable-slider-resizer {
    height: var(--resizer-height, auto);
    overflow: clip;
    overflow-clip-margin: var(--ni-8);

    transition: height var(--transition-increment) ease-out;
  }

  .splittable-slider-content {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xxs);
  }

  .splittable-slider-popover {
    min-width: var(--ni-240);
  }

  .splittable-slider-chips {
    display: flex;
    flex-wrap: wrap;
    gap: var(--gap-xs);

    padding: var(--gap-xxs);
  }

  .splittable-slider-chip {
    display: inline-flex;
    align-items: center;
    gap: var(--gap-xxs);

    height: var(--segmented-select-segment-height);
    padding: var(--ni-4) var(--ni-12);
    box-sizing: border-box;

    border: var(--border-thickness-xxs) solid var(--color-filter-chip-border);
    border-radius: var(--border-radius-pill);
    background-color: var(--color-filter-chip-background);
    color: var(--color-filter-chip-text);

    font-variant-numeric: tabular-nums;
    cursor: pointer;

    transition: border-color var(--transition-increment) ease-in-out;

    @include for-mouse {
      &:hover {
        border-color: var(--color-filter-chip-border-hover);
      }
    }

    .chip-label {
      @include visually-hidden;
    }

    :global(svg) {
      width: var(--ni-16);
      height: var(--ni-16);
      flex-shrink: 0;
    }
  }
</style>
