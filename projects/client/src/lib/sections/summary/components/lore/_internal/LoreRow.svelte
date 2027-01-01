<script lang="ts">
  import CaretRightIcon from "$lib/components/icons/CaretRightIcon.svelte";
  import LockIcon from "$lib/components/icons/LockIcon.svelte";
  import type { LoreRowProps } from "./LoreRowProps.ts";

  const {
    title,
    teaser,
    note,
    isLocked = false,
    isFocused = false,
    thumb,
    onclick,
  }: LoreRowProps = $props();

  const restoreFocus = (element: HTMLElement) => {
    if (isFocused) element.focus({ preventScroll: true });
  };
</script>

<button type="button" class="trakt-lore-row" use:restoreFocus {onclick}>
  {@render thumb?.()}
  <span class="row-copy">
    <span class="bold" dir="auto">{title}</span>
    <span class="secondary" dir="auto">{teaser}</span>
    {#if note}
      <span class="row-note small">{note}</span>
    {/if}
  </span>
  <span class="row-end">
    {#if isLocked}
      <LockIcon />
      <span class="visually-hidden">VIP</span>
    {:else}
      <span class="row-caret" aria-hidden="true">
        <CaretRightIcon />
      </span>
    {/if}
  </span>
</button>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-lore-row {
    display: flex;
    align-items: center;
    gap: var(--gap-s);
    width: 100%;
    min-height: var(--ni-80);
    padding: var(--ni-12) 0;

    appearance: none;
    background: none;
    border: 0;
    font: inherit;
    color: inherit;
    text-align: start;
    cursor: pointer;
    border-radius: var(--border-radius-s);
    -webkit-tap-highlight-color: transparent;
    transition: transform var(--transition-increment) ease-out;

    &:active {
      transform: scale(0.98);
    }

    &:focus-visible {
      outline: var(--border-thickness-xs) solid currentColor;
      outline-offset: var(--ni-2);
    }

    @include for-mouse {
      &:hover {
        .bold {
          color: var(--color-text-emphasis);
        }

        .row-end {
          opacity: 1;
        }
      }
    }

    .row-copy {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: var(--ni-2);
      min-width: 0;
      overflow-wrap: anywhere;

      .bold {
        hyphens: auto;
        hyphenate-limit-chars: 14 6 6;
      }
    }

    .row-note {
      color: var(--color-text-emphasis);
    }

    .row-end,
    .row-caret {
      display: flex;
      flex-shrink: 0;
      opacity: 0.55;

      :global(svg) {
        width: var(--ni-16);
        height: var(--ni-16);
      }
    }

    .visually-hidden {
      @include visually-hidden;
    }
  }
</style>
