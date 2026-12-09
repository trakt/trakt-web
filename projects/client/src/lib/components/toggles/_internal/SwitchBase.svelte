<script lang="ts">
  import SwitchIcon from "$lib/components/icons/SwitchIcon.svelte";
  import type { SwitchBaseProps } from "./SwitchBaseProps.ts";

  const {
    variant,
    label,
    innerText,
    color,
    navigationType,
    icon,
    checked,
    indeterminate,
    size = "normal",
    ...props
  }: SwitchBaseProps = $props();
</script>

<label
  class={variant === "novelty" ? "trakt-novelty-switch" : "trakt-switch"}
  class:has-custom-icon={!!icon}
  data-size={size}
>
  <input
    type="checkbox"
    role="switch"
    data-color={color}
    aria-label={label}
    data-dpad-navigation={navigationType}
    {checked}
    {indeterminate}
    {...props}
  />

  {#if variant === "novelty"}
    <span class="trakt-novelty-switch-tick">
      {#if icon}
        {@render icon()}
      {:else}
        <SwitchIcon />
      {/if}
    </span>
    {#if innerText && !indeterminate}
      <span class="trakt-novelty-switch-text bold ellipsis">
        {innerText}
      </span>
    {/if}
  {:else}
    <span class="switch-sheen"></span>
    <span class="switch-thumb"></span>
  {/if}
</label>

<style lang="scss">
  @use "$style/scss/mixins/index.scss" as *;

  .trakt-switch {
    --track-width: var(--ni-44);
    --track-height: var(--ni-24);

    --thumb-size: var(--ni-18);
    --thumb-inset: var(--ni-3);

    --switch-sheen-duration: calc(var(--transition-increment) * 6);
    --switch-sheen-delay: calc(var(--transition-increment) * 0.8);

    --thumb-travel: calc(
      var(--track-width) - var(--thumb-size) - 2 * var(--thumb-inset)
    );

    all: unset;
    box-sizing: border-box;
    cursor: pointer;

    display: block;
    position: relative;
    flex: none;

    width: var(--track-width);
    height: var(--track-height);

    border-radius: var(--border-radius-xl);
    background-color: var(--color-switch-track-off);
    box-shadow: inset 0 var(--ni-1) var(--ni-2) var(--color-switch-track-shadow);

    -webkit-tap-highlight-color: transparent;

    transition: var(--transition-increment) ease;
    transition-property: background-color, box-shadow;

    @include for-touch {
      &::before {
        content: "";

        position: absolute;
        inset-inline: 0;
        top: calc((var(--track-height) - var(--ni-44)) / 2);

        height: var(--ni-44);
      }
    }

    input {
      position: absolute;

      opacity: 0;
      width: 0;
      height: 0;
    }

    &:has(input:focus-visible) {
      outline: var(--border-thickness-xs) solid var(--color-input-focus);
      outline-offset: var(--ni-2);
    }

    &:has(input:checked) .switch-thumb {
      transform: translateX(calc(var(--rtl-sign) * var(--thumb-travel)));
    }

    &:has(input:indeterminate) .switch-thumb {
      transform: translateX(calc(var(--rtl-sign) * var(--thumb-travel) / 2));
    }

    /* :has() takes its argument's specificity, so live states exclude :disabled explicitly. */
    &:has(input:checked:not(:indeterminate):not(:disabled)) {
      background-color: var(--color-switch-track-on);
      box-shadow: var(--shadow-switch-track-on);

      .switch-thumb {
        background-color: var(--color-switch-thumb-on);
        box-shadow: var(--shadow-switch-thumb-on);
      }
    }

    &:has(input:checked:not(:indeterminate)) .switch-sheen::before {
      transform: translateX(calc(var(--rtl-sign) * 200%));
      transition: transform var(--switch-sheen-duration)
        cubic-bezier(0.25, 0.6, 0.3, 1) var(--switch-sheen-delay);
    }

    /*
     * The sheen is a transition, not an animation: it only runs when the
     * switch turns on, never on first paint, and turning off snaps it back.
     */
    .switch-sheen {
      position: absolute;
      inset: 0;
      overflow: hidden;
      border-radius: inherit;
      pointer-events: none;

      &::before {
        content: "";

        position: absolute;
        top: 0;
        bottom: 0;
        inset-inline-start: 0;
        width: 55%;

        background: linear-gradient(
          100deg,
          transparent,
          var(--color-switch-sheen),
          transparent
        );
        transform: translateX(calc(var(--rtl-sign) * -110%));
      }
    }

    &:has(input:indeterminate:not(:disabled)) {
      background-color: color-mix(
        in srgb,
        var(--color-switch-track-on) 40%,
        transparent
      );
    }

    &:has(input:disabled) {
      cursor: not-allowed;
      background-color: var(--color-switch-track-disabled);
      box-shadow: none;

      .switch-thumb {
        background-color: var(--color-switch-thumb-disabled);
      }
    }

    .switch-thumb {
      display: block;
      position: absolute;
      top: var(--thumb-inset);
      inset-inline-start: var(--thumb-inset);

      width: var(--thumb-size);
      height: var(--thumb-size);

      border-radius: 50%;
      background-color: var(--color-switch-thumb);

      transition: var(--transition-increment) ease;
      transition-property: transform, background-color, box-shadow;
    }
  }

  .trakt-switch[data-size="compact"] {
    --track-width: var(--ni-36);
    --track-height: var(--ni-22);
    --thumb-size: var(--ni-18);
    --thumb-inset: var(--ni-2);
  }

  @mixin state-styles($background-color, $foreground-color) {
    --color-foreground-switch: #{$background-color};
    --color-background-switch: #{$foreground-color};

    &:has(input:not([disabled]):is(:checked):not(:indeterminate)) {
      --color-foreground-switch: #{$foreground-color};
      --color-background-switch: #{$background-color};
    }

    @include for-mouse {
      &:hover:has(input:not([disabled])) {
        --color-foreground-switch: #{$foreground-color};
        --color-background-switch: #{$background-color};

        &:has(input:is(:checked)) {
          --color-foreground-switch: #{$background-color};
          --color-background-switch: #{$foreground-color};
        }
      }
    }
  }

  @mixin color-styles($color) {
    &:has(input[data-color="#{$color}"]) {
      $foreground-color: var(--color-switch-foreground-#{$color});
      $background-color: var(--color-switch-background-#{$color});
      --color-tick: var(--color-tick-#{$color});

      &.has-custom-icon {
        $foreground-color: var(--color-switch-foreground-#{$color});
        $background-color: var(--color-tick-#{$color});
        --color-tick: var(--color-switch-foreground-#{$color});
      }

      @include state-styles($background-color, $foreground-color);
    }
  }

  @keyframes direction-preview {
    0% {
      transform: rotate(initial);
    }
    50% {
      transform: rotate(45deg);
    }
    100% {
      transform: rotate(initial);
    }
  }

  .trakt-novelty-switch {
    --button-width: var(--custom-width, var(--ni-64));
    --button-height: var(--ni-28);

    --text-width: calc(var(--button-width) - var(--ni-40));
    --text-offset: var(--ni-10);

    --tick-size: var(--ni-20);
    --tick-offset: var(--ni-4);

    all: unset;
    cursor: pointer;

    display: flex;
    position: relative;
    align-items: center;

    min-width: var(--button-width);
    max-width: var(--button-width);
    width: var(--button-width);
    height: var(--button-height);

    box-shadow: var(--ni-0) var(--ni-4) var(--ni-4) var(--ni-0)
      color-mix(in srgb, var(--color-shadow) 25%, transparent) inset;

    box-sizing: border-box;
    padding: var(--ni-4);
    border-radius: var(--border-radius-l);

    transition: var(--transition-increment) ease-in-out;
    transition-property: background-color, outline;

    -webkit-tap-highlight-color: transparent;
    background-color: var(--color-background-switch);

    @each $color in "purple", "red", "blue", "orange", "default", "custom" {
      @include color-styles($color);
    }

    &:has(input:active[disabled]) {
      animation: jiggle-wiggle var(--animation-duration-jiggle-wiggle) infinite;
    }

    &:has(input[disabled]) {
      --color-foreground-switch: var(--color-foreground-button-disabled);
      --color-background-switch: var(--color-surface-button-disabled);
      --color-tick: var(--color-foreground-button-disabled);

      cursor: not-allowed;
    }

    &:has(input:indeterminate) {
      .trakt-novelty-switch-tick {
        opacity: 0.7;
      }
    }

    @include for-mouse {
      &:hover:has(input:not([disabled])) {
        .trakt-novelty-switch-tick {
          :global(svg) {
            animation: direction-preview calc(var(--transition-increment) * 2)
              ease-in;
          }
        }
      }
    }

    input {
      opacity: 0;
      width: 0;
      height: 0;
    }

    &:has(input:checked) {
      .trakt-novelty-switch-text {
        transform: translateX(0);
      }

      .trakt-novelty-switch-tick {
        transform: translateX(
          calc(
            var(--rtl-sign) *
              (var(--button-width) - var(--tick-size) - 2 * var(--tick-offset))
          )
        );

        :global(svg) {
          transform: rotate(90deg);
        }
      }
    }

    &:has(input:indeterminate) {
      .trakt-novelty-switch-tick {
        transform: translateX(
          calc(
            var(--rtl-sign) *
              (var(--button-width) - var(--tick-size) - 2 * var(--tick-offset)) /
              2
          )
        );

        :global(svg) {
          transform: rotate(45deg);
        }
      }
    }

    &:has(input:focus-visible) {
      outline: var(--border-thickness-xs) solid var(--color-foreground-switch);
    }

    .trakt-novelty-switch-text {
      user-select: none;
      color: var(--color-foreground-switch);

      transition: var(--transition-increment) ease-in-out;
      transition-property: color, transform;

      position: absolute;
      inset-inline-start: var(--text-offset);
      width: var(--text-width);

      transform: translateX(
        calc(
          var(--rtl-sign) *
            (var(--button-width) - var(--text-width) - 2 * var(--text-offset))
        )
      );
    }

    .trakt-novelty-switch-tick {
      display: flex;
      justify-content: center;
      align-items: center;

      position: absolute;
      top: var(--tick-offset);
      inset-inline-start: var(--tick-offset);

      width: var(--tick-size);
      height: var(--tick-size);

      background: var(--color-tick);
      color: var(--shade-10);
      border-radius: 50%;

      transition: var(--transition-increment) ease-in-out;
      transition-property: transform, opacity;

      :global(svg) {
        transition: transform var(--transition-increment) ease-in-out;
      }

      &::before {
        content: "";

        position: absolute;
        top: 0;
        inset-inline-start: 0;

        width: 100%;
        height: 100%;

        border-radius: 50%;

        box-shadow:
          0px -2px 4px 0px rgba(0, 0, 0, 0.25) inset,
          0px 1px 2px 0px rgba(255, 255, 255, 0.44) inset,
          var(--ni-0) var(--ni-2) var(--ni-8) var(--ni-0) rgba(0, 0, 0, 0.16);
      }
    }
  }

  .trakt-novelty-switch.has-custom-icon {
    &:has(input:checked) {
      .trakt-novelty-switch-tick {
        :global(svg) {
          transform: rotate(0deg);
        }
      }
    }

    .trakt-novelty-switch-tick {
      background: none;
      color: var(--color-foreground-switch);

      :global(svg) {
        width: var(--ni-16);
        height: var(--ni-16);
      }

      &::before {
        display: none;
      }
    }
  }
</style>
