<script lang="ts">
  import CaretDownIcon from "$lib/components/icons/CaretDownIcon.svelte";
  import CaretUpIcon from "$lib/components/icons/CaretUpIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";

  const {
    count,
    isOpen,
    onToggle,
    toggleKey,
    variant = "pill",
  }: {
    count: number;
    isOpen: boolean;
    onToggle: (event: MouseEvent) => void;
    toggleKey: string;
    variant?: "pill" | "plain";
  } = $props();

  const label = $derived(
    isOpen
      ? m.label_history_stack_hide({ count })
      : m.label_history_stack_show_all({ count }),
  );
</script>

<button
  type="button"
  class="history-stack-count-button"
  data-state={isOpen ? "open" : "closed"}
  data-variant={variant}
  aria-expanded={isOpen}
  aria-label={label}
  data-stack-toggle={toggleKey}
  onclick={onToggle}
>
  <span class="bold">{count}</span>
  {#if isOpen}
    <CaretUpIcon />
  {:else}
    <CaretDownIcon />
  {/if}
</button>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .history-stack-count-button {
    all: unset;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;

    position: relative;
    box-sizing: border-box;
    min-width: var(--ni-44);
    height: var(--ni-32);
    padding-inline: var(--ni-12);

    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--gap-xxs);

    border-radius: var(--border-radius-pill);
    background-color: var(--color-history-count-button-background);
    color: var(--color-text-primary);
    font-size: calc(13 * var(--ni-1));
    font-variant-numeric: tabular-nums;

    transition: var(--transition-increment) ease-in-out;
    transition-property: background-color, color;

    &::after {
      content: "";
      position: absolute;
      inset-block: calc((var(--ni-32) - var(--ni-44)) / 2);
      inset-inline: 0;
    }

    span {
      font-size: inherit;
    }

    :global(svg) {
      width: var(--ni-12);
      height: var(--ni-12);
    }

    &[data-state="open"] {
      background-color: var(--color-history-chip-active-background);
      color: var(--color-history-chip-active-foreground);
    }

    &[data-variant="plain"] {
      background-color: transparent;
      color: var(--color-text-primary);

      &[data-state="open"] {
        background-color: transparent;
        color: var(--color-text-primary);
      }

      @include for-mouse {
        &:hover {
          background-color: var(--color-history-count-button-background);
        }
      }
    }

    &:focus-visible {
      outline: var(--border-thickness-xs) solid var(--color-link-active);
      outline-offset: var(--ni-2);
    }

    @include for-mouse {
      &[data-state="closed"]:hover {
        background-color: var(--color-history-chip-badge-background);
      }
    }
  }
</style>
