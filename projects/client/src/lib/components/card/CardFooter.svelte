<script lang="ts">
  import { useEditMode } from "$lib/features/edit-mode/useEditMode";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import type { Snippet } from "svelte";
  import type { CardFooterProps } from "./CardFooterProps";

  const {
    children,
    action,
    tag,
    title,
    align = "center",
  }: CardFooterProps = $props();

  const { isEditMode } = useEditMode();
</script>

{#snippet tagArea(render: Snippet)}
  <div class="trakt-card-footer-tag">{@render render()}</div>
{/snippet}

<div class="trakt-card-footer" data-align={align}>
  {#if title}
    <div class="trakt-card-footer-stack">
      <div class="trakt-card-footer-title">{@render title()}</div>
      {#if tag}
        {@render tagArea(tag)}
      {/if}
    </div>
  {:else if tag}
    {@render tagArea(tag)}
  {/if}

  {#if children}
    <div class="trakt-card-footer-information">
      {@render children()}
    </div>
  {/if}

  {#if action && !$isEditMode}
    <RenderFor audience="all">
      <div class="trakt-card-footer-action">
        {@render action()}
      </div>
    </RenderFor>
  {/if}
</div>

<style>
  :global(.trakt-card-transparent) {
    .trakt-card-footer {
      padding: var(--ni-10) 0 0;
    }
  }

  .trakt-card-footer {
    position: relative;

    --card-height: var(--height-override-card, var(--height-card));
    --cover-height: var(--height-override-card-cover, var(--height-card-cover));

    height: calc(var(--card-height) - var(--cover-height));
    padding: var(--ni-8);
    box-sizing: border-box;

    display: flex;
    gap: var(--gap-xs);
    justify-content: space-between;
    align-items: center;

    &[data-align="start"] {
      align-items: flex-start;
    }

    :global(.trakt-link) {
      text-decoration: none;
    }

    .trakt-card-footer-stack {
      width: 100%;
      min-width: 0;
      overflow: hidden;

      display: flex;
      flex-direction: column;
      gap: var(--gap-micro);
    }

    .trakt-card-footer-title {
      min-width: 0;
    }

    .trakt-card-footer-tag {
      font-size: var(--font-size-text-small);

      width: 100%;
      overflow: hidden;

      display: flex;
      gap: var(--gap-micro);

      :global(span),
      :global(p) {
        font-size: var(--font-size-text-small);
      }
    }

    .trakt-card-footer-information {
      width: 100%;
      overflow: hidden;

      display: flex;
      flex-direction: column;

      :global(.trakt-card-tag) {
        display: flex;
      }

      :global(.trakt-card-title) {
        color: var(--color-override-card-title, var(--color-text-primary));
        margin: 0;
        font-weight: 500;

        :global(:has(~ .trakt-card-subtitle)) {
          font-weight: 600;
        }
      }

      :global(.trakt-card-subtitle) {
        color: var(--color-text-secondary);
        margin: 0;
        font-weight: 500;
        font-size: var(--font-size-text-small);
      }
    }
  }
</style>
