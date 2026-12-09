<script lang="ts">
  import DropdownCaretIcon from "$lib/components/dropdown/DropdownCaretIcon.svelte";
  import { Select } from "bits-ui";
  import type { SelectMenuAlign } from "../models/SelectMenuAlign.ts";
  import type { SelectTriggerVariant } from "../models/SelectTriggerVariant.ts";
  import type { Snippet } from "svelte";
  import type { SelectOption } from "../models/SelectOption.ts";
  import ScrollDownIcon from "./icons/ScrollDownIcon.svelte";
  import ScrollUpIcon from "./icons/ScrollUpIcon.svelte";

  type SelectSingleProps = {
    type: "single";
    value: string | undefined;
    onValueChange: (value: string) => void;
  };

  type SelectMultipleProps = {
    type: "multiple";
    value: string[];
    onValueChange: (value: string[]) => void;
  };

  type CustomTriggerProps = {
    trigger: Snippet<[{ props: Record<string, unknown>; open: boolean }]>;
    placeholder?: never;
    triggerLabel?: never;
    hasValue?: never;
    icon?: never;
    selectedOption?: never;
  };

  type DefaultTriggerProps = {
    trigger?: never;
    placeholder: string;
    triggerLabel: string;
    hasValue: boolean;
    icon?: Snippet;
    selectedOption?: SelectOption;
  };

  type SelectBaseProps = {
    disabled?: boolean;
    children: Snippet;
    header?: Snippet;
    autoWidth?: boolean;
    variant?: SelectTriggerVariant;
    align?: SelectMenuAlign;
  } & (CustomTriggerProps | DefaultTriggerProps) &
    (SelectSingleProps | SelectMultipleProps);

  const {
    placeholder,
    disabled,
    triggerLabel,
    hasValue,
    children,
    header,
    autoWidth = false,
    variant = "default",
    align = "center",
    icon,
    selectedOption,
    trigger,
    ...rest
  }: SelectBaseProps = $props();

  let open = $state(false);
</script>

{#snippet shell()}
  <Select.Trigger>
    {#snippet child({ props })}
      {#if trigger}
        {@render trigger({ props, open })}
      {:else}
        <button
          {...props}
          class="trakt-select-trigger"
          aria-label={placeholder}
          data-variant={variant}
          data-has-value={hasValue}
        >
          {#if icon}
            <span class="trigger-icon">{@render icon()}</span>
          {/if}
          <span class="trigger-label ellipsis capitalize">{triggerLabel}</span>
          {#if variant !== "pill"}
            {@render selectedOption?.tag?.(selectedOption)}
          {/if}
          <DropdownCaretIcon {open} />
        </button>
      {/if}
    {/snippet}
  </Select.Trigger>
  <Select.Portal>
    <Select.Content sideOffset={8} {align} forceMount>
      {#snippet child({ props, wrapperProps, open: contentOpen })}
        {#if contentOpen}
          <div {...wrapperProps}>
            <div
              {...props}
              class="trakt-select-content"
              data-auto-width={autoWidth}
            >
              {#if header}
                {@render header()}
              {/if}

              <Select.ScrollUpButton class="trakt-select-scroll-button">
                <ScrollUpIcon />
              </Select.ScrollUpButton>

              <Select.Viewport>
                {@render children()}
              </Select.Viewport>

              <Select.ScrollDownButton class="trakt-select-scroll-button">
                <ScrollDownIcon />
              </Select.ScrollDownButton>
            </div>
          </div>
        {/if}
      {/snippet}
    </Select.Content>
  </Select.Portal>
{/snippet}

{#if rest.type === "single"}
  <Select.Root
    type="single"
    value={rest.value}
    {disabled}
    onValueChange={rest.onValueChange}
    bind:open
  >
    {@render shell()}
  </Select.Root>
{:else}
  <Select.Root
    type="multiple"
    value={rest.value}
    {disabled}
    onValueChange={rest.onValueChange}
    bind:open
  >
    {@render shell()}
  </Select.Root>
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index.scss" as *;

  .trakt-select-trigger {
    --color-foreground-select: var(--color-foreground);
    --color-border-select: var(--color-border);
    --button-height: var(--ni-40);

    all: unset;
    cursor: pointer;

    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--gap-s);

    height: var(--button-height);
    overflow: hidden;
    min-width: 0;

    .trigger-label {
      flex: 1;
      min-width: 0;
    }

    .trigger-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;

      :global(svg) {
        width: var(--ni-16);
        height: var(--ni-16);
      }
    }

    padding: var(--ni-12);
    box-sizing: border-box;

    border-radius: var(--border-radius-field);
    border: var(--border-thickness-xxs) solid var(--color-border-select);

    background-color: var(--color-background-select);
    color: var(--color-foreground-select);

    transition: var(--transition-increment) ease-in-out;
    transition-property: background-color, color, border-color;

    -webkit-tap-highlight-color: transparent;

    &:not([data-disabled]) {
      @include for-mouse {
        &:hover {
          border-color: var(--color-text-secondary);
        }

        &:focus-visible {
          outline: var(--border-thickness-xs) solid var(--color-input-focus);
        }
      }
    }

    &[data-has-value="true"] {
      border-color: var(--purple-500);
    }

    &[data-disabled] {
      cursor: not-allowed;
      --color-foreground-select: var(--color-foreground-select-disabled);
      --color-background-select: var(--color-surface-button-disabled);
    }

    :global(.trakt-dropdown-caret) {
      width: var(--ni-12);
      height: var(--ni-12);
      flex-shrink: 0;
    }

    &[data-variant="chip"] {
      --button-height: var(--segmented-select-segment-height);
      --chip-background: var(
        --select-chip-background,
        var(--color-segmented-track-background)
      );
      --chip-border: var(
        --select-chip-border,
        var(--color-segmented-track-border)
      );

      max-width: 100%;
      padding: var(--ni-4) var(--ni-12);
      gap: var(--gap-xxs);

      border-radius: var(--border-radius-pill);
      border-color: var(--chip-border);
      background-color: var(--chip-background);
      color: var(--color-text-secondary);

      &[data-has-value="true"] {
        --chip-background: var(--color-filter-chip-background);
        --chip-border: var(--color-filter-chip-border);

        color: var(--color-filter-chip-text);
      }

      &:not([data-disabled]) {
        @include for-mouse {
          &:hover,
          &:focus-visible {
            border-color: var(--chip-border);
          }

          &:not([data-has-value="true"]):hover,
          &:not([data-has-value="true"]):focus-visible {
            border-color: var(--color-filter-chip-border-hover);
            color: var(--color-text-primary);
          }
        }
      }
    }

    /* Beside a section label: the height, caps and stroke of its filter pills. */
    &[data-variant="pill"] {
      --button-height: calc(var(--ni-24) + var(--ni-2));

      max-width: 100%;
      padding: 0 var(--ni-12);
      gap: var(--ni-6);

      border-radius: var(--border-radius-pill);
      border-color: var(--color-segmented-track-border);
      background-color: var(--color-segmented-track-background);
      color: var(--color-text-primary);

      /* Set on the span itself: the global sheet sizes every bare span. */
      .trigger-label {
        @include label;
        line-height: 1;
      }

      .trigger-icon {
        :global(.select-pill-flag) {
          font-size: var(--ni-14);
          line-height: var(--ni-14);
        }
      }

      :global(.trakt-dropdown-caret) {
        width: var(--ni-10);
        height: var(--ni-10);
      }

      /* Filters set these hooks to tint the pill while it narrows the results. */
      &[data-has-value="true"] {
        border-color: var(
          --select-pill-value-border,
          var(--color-segmented-track-border)
        );
        background-color: var(
          --select-pill-value-background,
          var(--color-segmented-track-background)
        );
        color: var(--select-pill-value-color, var(--color-text-primary));
      }

      &:not([data-disabled]) {
        @include for-mouse {
          &:hover,
          &:focus-visible {
            border-color: var(--color-filter-chip-border-hover);
          }

          &[data-has-value="true"]:hover,
          &[data-has-value="true"]:focus-visible {
            border-color: var(
              --select-pill-value-border,
              var(--color-filter-chip-border-hover)
            );
          }
        }
      }

      /* Its own colours bypass the disabled tokens above, so it dims instead. */
      &[data-disabled] {
        opacity: 0.4;
      }
    }
  }

  .trakt-select-content[data-auto-width="true"] {
    width: max-content;
    min-width: var(--bits-select-anchor-width);
    max-width: min(var(--ni-240), var(--bits-floating-available-width));

    &:has(:global(.trakt-select-search)) {
      width: min(var(--ni-240), var(--bits-floating-available-width));
    }
  }

  .trakt-select-content {
    z-index: calc(var(--layer-menu) + 1);

    width: var(--bits-select-anchor-width);
    max-height: min(var(--ni-276), var(--bits-floating-available-height));

    transform-origin: var(--bits-select-content-transform-origin);

    @include floating-list;

    &[data-state="open"] {
      animation: select-scale-in var(--transition-increment) ease-out;
    }

    @media (prefers-reduced-motion: reduce) {
      &[data-state="open"] {
        animation-name: select-fade-in;
      }
    }
  }

  @keyframes select-scale-in {
    from {
      opacity: 0;
      transform: scale(0.96);
    }
  }

  @keyframes select-fade-in {
    from {
      opacity: 0;
    }
  }

  :global(.trakt-select-scroll-button) {
    display: flex;
    align-items: center;
    justify-content: center;

    width: 100%;
    height: var(--ni-24);

    :global(svg) {
      width: var(--ni-12);
      height: var(--ni-12);

      color: var(--color-select-muted-foreground);
    }
  }
</style>
