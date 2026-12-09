<script lang="ts" generics="TValue extends string">
  import { goto } from "$app/navigation";
  import Tooltip from "$lib/components/tooltip/Tooltip.svelte";
  import { DpadNavigationType } from "$lib/features/navigation/models/DpadNavigationType";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import { appendGlobalParameters } from "$lib/features/parameters/appendGlobalParameters.ts";
  import type { SegmentedSelectOption } from "./models/SegmentedSelectOption.ts";
  import type { SegmentedSelectProps } from "./models/SegmentedSelectProps.ts";
  import { scrollSelectedIntoView } from "./_internal/scrollSelectedIntoView.ts";
  import {
    trackSelector,
    type TrackSelectorParams,
  } from "./_internal/trackSelector.ts";

  const unfoldStaggerMs = 60;

  const {
    options,
    value,
    variant = "regular",
    style = "default",
    disabled = false,
    fill = false,
    ariaLabel,
    icon,
    expandable = false,
    collapsedCount = 0,
    expanded = false,
    extension,
    leading,
    isLeadingOpen = false,
    onChange,
  }: SegmentedSelectProps<TValue> = $props();

  const selectedIndex = $derived(
    Math.max(
      0,
      options.findIndex((option) => option.value === value),
    ),
  );

  const hasExtension = $derived(expandable && Boolean(extension) && expanded);

  const collapseFrom = $derived(
    expandable ? options.length - collapsedCount : options.length,
  );
  const isCollapsed = (index: number, option: SegmentedSelectOption<TValue>) =>
    Boolean(option.isFolded) || (!expanded && index >= collapseFrom);

  const unfoldDelay = (index: number) => {
    if (index < collapseFrom) return "0ms";
    const step = expanded ? index - collapseFrom : options.length - 1 - index;
    return `${step * unfoldStaggerMs}ms`;
  };

  type SegmentPropsParams = {
    option: SegmentedSelectOption<TValue>;
    index: number;
    collapsed: boolean;
  };

  const segmentProps = ({ option, index, collapsed }: SegmentPropsParams) => ({
    class: [
      "segment",
      !collapsed && index === selectedIndex && "is-selected",
      collapsed && "is-collapsed",
    ],
    style: `--unfold-delay: ${unfoldDelay(index)}`,
    role: collapsed ? undefined : "radio",
    "aria-checked": collapsed ? undefined : index === selectedIndex,
    "aria-hidden": collapsed || undefined,
    "aria-label": option.label ?? option.text,
    tabindex: collapsed || disabled ? -1 : undefined,
    "data-dpad-navigation": collapsed ? undefined : DpadNavigationType.Item,
  });

  const select = (next: TValue) => {
    onChange(next);
  };

  const navigate = (
    option: SegmentedSelectOption<TValue>,
    event: MouseEvent,
  ) => {
    event.preventDefault();
    select(option.value);

    const resolvedHref = (event.currentTarget as HTMLAnchorElement).href;
    goto(resolvedHref, {
      replaceState: true,
      keepFocus: true,
      noScroll: true,
    });
  };

  const isReducedMotion = useMedia(WellKnownMediaQuery.reducedMotion);
  const isLabelHidden = $derived(variant === "compact" && Boolean(icon));

  let selectorEl = $state<HTMLElement>();
  let segmentEls = $state<Array<HTMLElement | undefined>>([]);

  const isSelectedVariant = $derived(
    variant === "selected-label" || variant === "selected-icon",
  );

  const selectorParams = $derived<TrackSelectorParams>({
    isFluid: expandable || isSelectedVariant,
    shouldMorph: isSelectedVariant,
    isClipped: variant === "selected-icon",
    isReducedMotion: $isReducedMotion,
    selector: selectorEl,
    target: segmentEls[selectedIndex],
  });
</script>

{#snippet segment(option: SegmentedSelectOption<TValue>, index: number)}
  {@const collapsed = isCollapsed(index, option)}
  {#if option.href}
    <a
      bind:this={segmentEls[index]}
      {...segmentProps({ option, index, collapsed })}
      aria-disabled={disabled ? "true" : undefined}
      href={option.href}
      use:appendGlobalParameters={option.href}
      onclick={(event) => {
        if (disabled || collapsed) {
          event.preventDefault();
          return;
        }
        navigate(option, event);
      }}
    >
      {@render body(option)}
    </a>
  {:else}
    <button
      bind:this={segmentEls[index]}
      type="button"
      {...segmentProps({ option, index, collapsed })}
      disabled={collapsed || disabled}
      onclick={() => select(option.value)}
    >
      {@render body(option)}
    </button>
  {/if}
{/snippet}

{#snippet body(option: SegmentedSelectOption<TValue>)}
  {#if icon}
    <span class="segment-icon">{@render icon(option)}</span>
  {/if}
  {#if variant !== "compact" || !icon}
    <span class="segment-label">
      <span class="label-text bold ellipsis capitalize">{option.text}</span>
      {#if option.count != null}
        <span class="label-count small">{option.count}</span>
      {/if}
    </span>
  {/if}
{/snippet}

<div
  class="trakt-segmented-select"
  use:scrollSelectedIntoView={{
    isEnabled: variant === "selected-icon",
    isReducedMotion: $isReducedMotion,
    target: segmentEls[selectedIndex],
  }}
  class:has-extension={hasExtension}
  role="radiogroup"
  aria-label={ariaLabel}
  data-variant={variant}
  data-style={style}
  data-fill={fill ? "true" : undefined}
  data-expandable={expandable ? "true" : undefined}
  style:--segment-count={options.length}
  style:--selected-index={selectedIndex}
>
  <div
    class="segment-row"
    use:trackSelector={selectorParams}
    data-dpad-navigation={DpadNavigationType.List}
  >
    <div
      class="segment-selector"
      bind:this={selectorEl}
      aria-hidden="true"
    ></div>

    {#if leading}
      <div
        class="segment-leading"
        data-open={isLeadingOpen}
        inert={!isLeadingOpen || undefined}
      >
        <div class="segment-leading-content">
          {@render leading()}
        </div>
      </div>
    {/if}

    {#each options as option, index (option.value)}
      {#if isLabelHidden}
        <Tooltip content={option.text} variant="compact">
          {@render segment(option, index)}
        </Tooltip>
      {:else}
        {@render segment(option, index)}
      {/if}
    {/each}
  </div>

  {#if hasExtension}
    <div class="segment-extension">
      <div class="extension-divider"></div>
      <div class="extension-content">
        {@render extension?.()}
      </div>
    </div>
  {/if}
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-segmented-select {
    @include glass-segmented-recipe;

    --segment-height: var(--segmented-select-segment-height);
    --segment-inset: var(--ni-4);
    --segment-block-inset: var(--segment-inset);
    --segment-gap: var(--gap-xs);
    --track-base-radius: var(
      --segmented-select-radius,
      var(--border-radius-pill)
    );
    --track-radius: var(--track-base-radius);
    --segment-radius: calc(var(--track-base-radius) - var(--segment-inset));
    --selector-shadow: var(--glass-thumb-shadow);
    --track-shadow: var(--glass-track-shadow);

    position: relative;
    box-sizing: border-box;
    width: fit-content;
    max-width: 100%;

    display: flex;
    flex-direction: column;

    padding: var(--segment-block-inset) var(--segment-inset);
    border-radius: var(--track-radius);
    background-color: var(
      --segmented-select-background,
      var(--glass-track-fill)
    );
    box-shadow: var(--track-shadow);
    backdrop-filter: blur(var(--ni-8));

    &[data-fill="true"] {
      width: 100%;
    }

    &.has-extension {
      --segment-block-inset: var(--segmented-select-extension-inset);
      --track-radius: var(--segmented-select-extension-radius);
    }

    .segment-row {
      position: relative;

      display: grid;
      grid-template-columns: repeat(var(--segment-count), 1fr);
      gap: var(--segment-gap);

      --selector-width: calc(
        (100% - var(--segment-gap) * (var(--segment-count) - 1)) /
          var(--segment-count)
      );
    }

    &[data-variant="compact"] .segment-row {
      grid-template-columns: repeat(
        var(--segment-count),
        var(--segment-height)
      );
    }
  }

  .segment-selector {
    position: absolute;
    z-index: 0;
    top: 0;
    bottom: 0;
    inset-inline-start: 0;
    width: var(--selector-width);

    transform: translateX(
      calc(
        var(--rtl-sign, 1) * var(--selected-index) * (100% + var(--segment-gap))
      )
    );

    border-radius: var(--segment-radius);
    background: var(--glass-thumb-fill);
    box-shadow: var(--selector-shadow);

    transition: var(--glass-thumb-transition);

    @media (prefers-reduced-motion: reduce) {
      transition: none;
    }
  }

  .segment {
    all: unset;

    position: relative;
    z-index: var(--layer-raised);
    box-sizing: border-box;

    min-width: 0;
    height: var(--segment-height);

    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--gap-xs);

    padding-inline: var(--ni-12);
    cursor: pointer;

    color: var(--glass-text);
    font-size: var(--font-size-text);
    border-radius: var(--segment-radius);

    -webkit-tap-highlight-color: transparent;

    transition: color var(--transition-increment) ease-in-out;

    .segment-label {
      display: inline-flex;
      align-items: center;
      gap: var(--gap-xxs);
      min-width: 0;
    }

    /* Plain text, like the tab count: the number rides the label's colour. */
    .label-count {
      flex-shrink: 0;

      font-weight: 600;
      font-variant-numeric: tabular-nums;
    }

    .segment-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;

      :global(svg) {
        display: block;
        width: var(--ni-18);
        height: var(--ni-18);
      }
    }

    &.is-selected {
      color: var(--glass-text-active);
      cursor: default;
    }

    &:not(.is-selected) {
      @include for-mouse {
        &:hover {
          color: var(--color-text-primary);
        }
      }
    }

    &:focus-visible {
      outline: var(--ni-2) solid var(--glass-text-active);
      outline-offset: calc(-1 * var(--ni-2));
    }

    &[disabled],
    &[aria-disabled="true"] {
      cursor: not-allowed;
      color: var(--color-foreground-button-disabled);
    }

    &[aria-disabled="true"] {
      pointer-events: none;
    }
  }

  .trakt-segmented-select[data-variant="compact"] {
    :global(.trakt-tooltip-trigger) {
      width: 100%;
      height: 100%;
    }

    :global(.trakt-tooltip-trigger .segment) {
      width: 100%;
    }

    .segment {
      padding-inline: 0;
    }
  }

  .trakt-segmented-select[data-expandable="true"],
  .trakt-segmented-select[data-variant="selected-label"],
  .trakt-segmented-select[data-variant="selected-icon"] {
    --expand-duration: 360ms;
    --expand-slide: var(--transition-spring-duration);
    --expand-ease: cubic-bezier(0.22, 1, 0.36, 1);
    --selector-ease: var(--transition-spring-ease);

    .segment-row {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0;
    }

    .segment {
      flex: none;
      max-inline-size: var(--ni-160);
      white-space: nowrap;
      overflow: hidden;

      transition:
        color var(--transition-increment) ease-in-out,
        max-inline-size var(--expand-duration) var(--expand-ease)
          var(--unfold-delay, 0ms),
        opacity var(--expand-duration) var(--expand-ease)
          var(--unfold-delay, 0ms),
        padding-inline var(--expand-duration) var(--expand-ease)
          var(--unfold-delay, 0ms),
        margin-inline-start var(--expand-duration) var(--expand-ease)
          var(--unfold-delay, 0ms);
    }

    .segment + .segment {
      margin-inline-start: var(--segment-gap);
    }

    /*
      The leading slot opens inside the track, in front of the segments,
      without changing the track's height.
    */
    .segment-leading {
      flex: none;
      display: grid;
      grid-template-columns: 0fr;
      overflow: hidden;
      opacity: 0;

      transition:
        grid-template-columns var(--expand-duration) var(--expand-ease),
        margin-inline-end var(--expand-duration) var(--expand-ease),
        opacity var(--transition-increment) ease-in-out;

      &[data-open="true"] {
        grid-template-columns: 1fr;
        margin-inline-end: var(--segment-gap);
        opacity: 1;
        transition-delay: 0ms, 0ms, var(--transition-increment);
      }
    }

    .segment-leading-content {
      display: flex;
      align-items: center;
      min-width: 0;
      height: var(--segment-height);
    }

    .segment.is-collapsed {
      max-inline-size: 0;
      padding-inline: 0;
      margin-inline-start: 0;
      opacity: 0;
      pointer-events: none;
    }

    .segment-selector {
      inset-inline: auto;
      left: 0;
      width: var(--selector-w, 0);
      transform: translateX(var(--selector-x, 0));
      opacity: 0;
      transition: none;
    }

    .segment.is-selected {
      background: var(--glass-thumb-fill);
      box-shadow: var(--selector-shadow);
    }

    .segment-row:global([data-measured]) .segment-selector {
      opacity: 1;
    }

    .segment-row:global([data-measured]) .segment.is-selected {
      background: none;
      box-shadow: none;
    }

    .segment-row:global([data-settled]) .segment-selector {
      transition:
        transform var(--expand-slide) var(--selector-ease),
        width var(--expand-slide) var(--selector-ease),
        opacity var(--transition-increment) ease-in-out;
    }

    .segment-row:global([data-tracking]) .segment-selector {
      transition: opacity var(--transition-increment) ease-in-out;
    }

    @media (prefers-reduced-motion: reduce) {
      .segment,
      .segment-leading,
      .segment-row:global([data-settled]) .segment-selector,
      .segment-row:global([data-tracking]) .segment-selector {
        transition: none;
      }
    }
  }

  .trakt-segmented-select[data-fill="true"] {
    &[data-variant="selected-label"],
    &[data-variant="selected-icon"] {
      .segment-row {
        display: grid;
        grid-template-columns: repeat(var(--segment-count), minmax(0, 1fr));
      }

      .segment {
        max-inline-size: none;
      }

      .segment + .segment {
        margin-inline-start: 0;
      }
    }
  }

  .trakt-segmented-select[data-variant="selected-label"],
  .trakt-segmented-select[data-variant="selected-icon"] {
    --expand-duration: 240ms;
    --expand-slide: 240ms;
    --expand-ease: cubic-bezier(0.3, 0, 0.2, 1);
  }

  .trakt-segmented-select[data-variant="selected-label"] {
    .segment {
      gap: 0;
      padding-inline: var(--ni-8);

      .segment-label {
        display: grid;
        grid-template-columns: 1fr;
        margin-inline-start: var(--gap-xs);

        transition:
          grid-template-columns var(--expand-duration) var(--expand-ease),
          margin-inline-start var(--expand-duration) var(--expand-ease),
          opacity var(--expand-duration) var(--expand-ease);

        .label-text {
          min-width: 0;
          overflow: hidden;
          white-space: nowrap;
          text-overflow: clip;
        }
      }

      &.is-selected {
        padding-inline: var(--ni-12);
      }

      &:not(.is-selected) .segment-label {
        grid-template-columns: 0fr;
        margin-inline-start: 0;
        opacity: 0;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .segment .segment-label {
        transition: none;
      }
    }
  }

  .trakt-segmented-select[data-variant="selected-icon"] {
    --scroll-inset: var(--segmented-select-scroll-inset, var(--segment-inset));
    --scroll-fade: var(--segmented-select-scroll-fade, var(--ni-0));
    --scroll-fade-dir: to right;

    &:dir(rtl) {
      --scroll-fade-dir: to left;
    }

    padding-inline: var(--scroll-inset);
    scroll-padding-inline: var(--scroll-inset);

    overflow-x: auto;
    overscroll-behavior-x: contain;
    scrollbar-width: none;

    mask-image: linear-gradient(
      var(--scroll-fade-dir),
      black calc(100% - var(--scroll-fade)),
      transparent
    );

    &::-webkit-scrollbar {
      display: none;
    }

    .segment-row {
      width: max-content;
    }

    .segment {
      gap: 0;
      max-inline-size: none;

      .segment-icon {
        overflow: hidden;
        width: var(--ni-18);
        margin-inline-end: var(--gap-xs);

        transition:
          width var(--expand-duration) var(--expand-ease),
          margin-inline-end var(--expand-duration) var(--expand-ease),
          opacity var(--expand-duration) var(--expand-ease);
      }

      &:not(.is-selected) .segment-icon {
        width: 0;
        margin-inline-end: 0;
        opacity: 0;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .segment .segment-icon {
        transition: none;
      }
    }
  }

  /* No track: each option is its own 26px pill inside a 44px target. */
  .trakt-segmented-select[data-style="pills"] {
    --segment-height: calc(var(--ni-24) + var(--ni-2));
    --segment-inset: var(--ni-0);
    --segment-block-inset: calc((var(--ni-44) - var(--segment-height)) / 2);
    --segment-gap: var(--ni-6);
    --segment-radius: var(--border-radius-pill);
    --glass-thumb-transition: transform var(--transition-spring-duration)
      var(--transition-spring-ease);

    --overshoot-room: var(--segmented-select-overshoot-room, var(--ni-32));

    padding-inline: calc(var(--scroll-inset) + var(--overshoot-room));
    margin-inline: calc(-1 * var(--overshoot-room));
    max-width: calc(100% + 2 * var(--overshoot-room));
    pointer-events: none;

    background-color: transparent;
    box-shadow: none;
    backdrop-filter: none;

    .segment {
      pointer-events: auto;
      padding-inline: var(--ni-12);
      color: var(--color-text-secondary);
      transition-property: background-color, color, box-shadow;

      &::before {
        content: "";
        position: absolute;
        inset-block: calc(-1 * var(--segment-block-inset));
        inset-inline: 0;
      }

      &:not(.is-selected) {
        background-color: var(--color-segmented-track-background);
        box-shadow: inset 0 0 0 var(--border-thickness-xxs)
          var(--color-segmented-track-border);

        @include for-mouse {
          &:hover {
            box-shadow: inset 0 0 0 var(--border-thickness-xxs)
              var(--color-filter-chip-border-hover);
            color: var(--color-text-primary);
          }
        }
      }

      &.is-selected {
        color: var(--color-segmented-selector-foreground);
      }

      /* Set on the span itself: the global sheet sizes every bare span. */
      .label-text {
        font-size: var(--font-size-text-small);
        font-weight: 700;
        letter-spacing: 0.08em;
        line-height: 1;
        text-transform: uppercase;
      }

      .segment-icon :global(svg) {
        width: var(--ni-14);
        height: var(--ni-14);
      }
    }

    &[data-variant="selected-icon"] .segment {
      .segment-icon {
        width: var(--ni-14);
        margin-inline-end: var(--ni-6);
      }

      &:not(.is-selected) .segment-icon {
        width: 0;
        margin-inline-end: 0;
      }
    }
  }

  // Glass size: a taller pill of equal halves; the live option's count takes
  // the accent. The glass colours themselves are the base look.
  .trakt-segmented-select[data-variant="glass"] {
    --segment-height: var(--ni-40);
    --segment-gap: var(--ni-0);
    --track-base-radius: calc(
      var(--segment-height) / 2 + var(--segment-inset)
    );
    --segment-radius: calc(var(--segment-height) / 2);
    --segment-font-size: calc(var(--ni-14) + var(--ni-1));
    --segment-count-font-size: calc(var(--ni-12) + var(--ni-1));

    // The overshoot may lean the thumb past the track's edge for a frame.
    overflow: visible;

    .segment {
      .segment-label {
        gap: var(--ni-8);
      }

      // Sized on the spans themselves: the app types every bare span as
      // body text, which an inherited size would lose to.
      .label-text {
        font-size: var(--segment-font-size);
        font-weight: 700;
      }

      .label-count {
        font-size: var(--segment-count-font-size);
      }

      &.is-selected .label-count {
        color: var(--color-segmented-glass-count);
      }
    }
  }

  .trakt-segmented-select[data-style="chips"] {
    --track-shadow: none;
    --segment-inset: var(--ni-0);
    --segment-block-inset: var(--ni-0);
    --segment-gap: var(--gap-xs);

    background-color: transparent;
    backdrop-filter: none;

    .segment-row {
      display: flex;
      align-items: center;
    }

    .segment-selector {
      display: none;
    }

    .segment {
      flex: none;
      padding-inline: var(--ni-14);

      border-radius: var(--border-radius-pill);
      background-color: var(--color-history-pill-background);
      color: var(--color-text-secondary);
      font-size: calc(13 * var(--ni-1));

      transition: var(--transition-increment) ease-in-out;
      transition-property: color, background-color;

      &.is-selected {
        background-color: var(--color-history-chip-active-background);
        color: var(--color-history-chip-active-foreground);
      }

      .segment-label {
        gap: var(--ni-8);
      }

      .label-text {
        font-size: inherit;
      }

      .label-count {
        box-sizing: border-box;
        height: var(--ni-20);
        padding-inline: var(--ni-8);

        display: inline-flex;
        align-items: center;
        justify-content: center;

        border-radius: var(--border-radius-pill);
        background-color: var(--color-history-chip-badge-background);

        font-size: var(--ni-12);
        font-weight: 700;
        line-height: 1;
        font-variant-numeric: tabular-nums;
      }

      &.is-selected .label-count {
        background-color: color-mix(
          in srgb,
          var(--color-history-chip-active-foreground) 12%,
          transparent
        );
      }

      &:focus-visible {
        outline-color: var(--color-input-focus);
        outline-offset: var(--ni-2);
      }
    }
  }

  .trakt-segmented-select[data-style="minimal"] {
    --segment-height: var(--segmented-select-minimal-segment-height);
    --segment-inset: var(--ni-0);
    --track-shadow: none;
    --segment-block-inset: var(--gap-xs);
    --selector-shadow:
      inset 0 0 0 var(--border-thickness-xxs)
        var(--color-segmented-selector-border),
      var(--shadow-base);

    margin-block: calc(-1 * var(--segment-block-inset));

    background-color: transparent;
    backdrop-filter: none;

    .segment {
      padding-inline: var(--ni-10);

      .segment-icon :global(svg) {
        width: var(--ni-16);
        height: var(--ni-16);
      }
    }
  }

  .segment-extension {
    box-sizing: border-box;
    height: var(--segmented-select-extension-height);

    display: flex;
    flex-direction: column;
  }

  .extension-divider {
    flex-shrink: 0;
    height: var(--border-thickness-xxs);
    margin-block-start: var(--segment-block-inset);
    background: var(--color-segmented-track-border);
  }

  .extension-content {
    position: relative;
    flex: 1;
    min-height: 0;

    display: flex;
    align-items: flex-end;

    &::after {
      content: "";

      position: absolute;
      inset-inline: var(--segmented-select-extension-indicator-inset);
      bottom: calc(-1 * var(--segmented-select-extension-indicator-offset));
      height: var(--segmented-select-extension-indicator-radius);

      box-sizing: border-box;
      border-block-end: var(--ni-2) solid var(--color-input-focus);
      border-end-start-radius: var(
        --segmented-select-extension-indicator-radius
      );
      border-end-end-radius: var(--segmented-select-extension-indicator-radius);

      transform: scaleX(0);
      transition: transform var(--transition-increment) ease-in-out;
    }

    &:focus-within::after {
      transform: scaleX(1);
    }

    @media (prefers-reduced-motion: reduce) {
      &::after {
        transition: none;
      }
    }
  }
</style>
