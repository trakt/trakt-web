<script lang="ts">
  import type { YirShareActionProps } from "./YirShareActionProps";

  const {
    label,
    icon,
    variant = "secondary",
    onclick,
    href,
  }: YirShareActionProps = $props();

  const hint = $derived(variant === "secondary" ? label : undefined);
</script>

{#if href}
  <a
    class="yir-share-action"
    data-variant={variant}
    {href}
    target="_blank"
    rel="noopener noreferrer"
    {onclick}
    aria-label={hint}
    title={hint}
  >
    {@render content()}
  </a>
{:else}
  <button
    class="yir-share-action"
    data-variant={variant}
    type="button"
    {onclick}
    aria-label={hint}
    title={hint}
  >
    {@render content()}
  </button>
{/if}

{#snippet content()}
  {@render icon()}
  {#if variant !== "secondary"}
    <span class="yir-share-action-label">{label}</span>
  {/if}
{/snippet}

<style lang="scss">
  .yir-share-action {
    -webkit-tap-highlight-color: transparent;
    display: inline-flex;
    align-items: center;
    gap: var(--ni-8);
    height: var(--ni-40);
    padding-inline: var(--ni-16);
    border: 0;
    border-radius: var(--border-radius-xxl);
    font: inherit;
    font-size: var(--font-size-tag);
    font-weight: 600;
    text-decoration: none;
    white-space: nowrap;
    cursor: pointer;

    :global(svg) {
      width: var(--ni-18);
      height: var(--ni-18);
      flex: none;
    }

    &:focus-visible {
      outline: var(--ni-2) solid var(--color-yir-text-primary);
      outline-offset: var(--ni-2);
    }
  }

  .yir-share-action[data-variant="tonal"] {
    background: var(--color-yir-surface-chip);
    color: var(--color-yir-text-primary);
  }

  .yir-share-action[data-variant="primary"] {
    background: var(--color-yir-accent);
    color: var(--color-yir-background);
  }

  .yir-share-action[data-variant="secondary"] :global(svg) {
    animation: var(--yir-share-action-icon-animation, none)
      calc(2 * var(--transition-increment)) cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  @keyframes -global-yir-share-action-icon-in {
    from {
      opacity: 0;
      transform: scale(0.5) rotate(-90deg);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .yir-share-action[data-variant="secondary"] :global(svg) {
      animation: none;
    }
  }

  .yir-share-action[data-variant="secondary"] {
    justify-content: center;
    width: var(--ni-40);
    padding-inline: 0;
    background: var(--color-yir-surface-chip);
    color: var(--color-yir-text-primary);
  }
</style>
