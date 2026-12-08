<script lang="ts">
  import type { YirShareActionProps } from "./YirShareActionProps";

  const {
    label,
    icon,
    variant = "secondary",
    onclick,
  }: YirShareActionProps = $props();
</script>

<button
  class="yir-share-action"
  data-variant={variant}
  type="button"
  {onclick}
  aria-label={variant === "secondary" ? label : undefined}
  title={variant === "secondary" ? label : undefined}
>
  {@render content()}
</button>

{#snippet content()}
  {@render icon()}
  {#if variant === "primary"}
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

  .yir-share-action[data-variant="primary"] {
    background: var(--color-yir-accent);
    color: var(--color-yir-background);
  }

  .yir-share-action[data-variant="secondary"] {
    justify-content: center;
    width: var(--ni-40);
    padding-inline: 0;
    background: var(--color-yir-surface-chip);
    color: var(--color-yir-text-primary);
  }
</style>
