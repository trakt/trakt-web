<script lang="ts">
  import { useEditMode } from "$lib/features/edit-mode/useEditMode";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import type { CardActionBarProps } from "./CardActionBarProps";

  const { isEditMode } = useEditMode();
  const {
    actions,
    variant = "default",
    leading,
    leadingPlacement = "beside-menu",
  }: CardActionBarProps = $props();
</script>

{#if !$isEditMode}
  <RenderFor audience="authenticated">
    <div class="trakt-card-action-bar" data-variant={variant}>
      {#if leading}
        <div class="leading" data-placement={leadingPlacement}>
          {@render leading()}
        </div>
      {/if}
      {@render actions()}
    </div>
  </RenderFor>
{/if}

<style>
  .trakt-card-action-bar {
    --height-action-bar: var(--ni-48);

    position: absolute;
    height: var(--height-action-bar);

    top: 0;
    inset-inline-end: 0;
    inset-inline-start: 0;
    z-index: var(--layer-floating);

    transform-origin: 50%
      calc(var(--height-override-card-cover, var(--height-card-cover)) / 2);
    transform: var(--transform-card-action-bar, none);

    pointer-events: none;

    &[data-variant="default"] {
      --action-bar-shadow-origin: top right;

      &:dir(rtl) {
        --action-bar-shadow-origin: top left;
      }

      &::before {
        content: "";

        width: var(--height-action-bar);
        height: var(--height-action-bar);

        position: absolute;
        top: 0;
        inset-inline-end: 0;

        border-start-end-radius: var(--border-radius-m);

        background-image: radial-gradient(
          circle at var(--action-bar-shadow-origin),
          color-mix(in srgb, var(--color-shadow) 30%, transparent) 15%,
          transparent 65%
        );
      }
    }

    :global(.trakt-popup-menu-button) {
      position: absolute;
      inset-inline-end: 0;
    }

    .leading {
      position: absolute;
      display: flex;
      align-items: center;
      justify-content: center;
      pointer-events: auto;

      &[data-placement="beside-menu"] {
        top: 0;
        inset-inline-end: calc(var(--ni-32) + var(--gap-s));
        height: var(--ni-32);
      }

      &[data-placement="corner"] {
        top: var(--ni-8);
        inset-inline-start: var(--ni-8);

        border-radius: 50%;
        background: color-mix(in srgb, var(--color-shadow) 60%, transparent);
      }
    }

    :global(> *) {
      pointer-events: auto;
    }
  }

  :global(.trakt-card):has(:global(.trakt-card-cover-image)) {
    :global(.trakt-card-action-bar)::before {
      opacity: 0;
      transition: opacity var(--transition-increment) ease-in-out;
    }

    &:has(:global(.image-loaded)) :global(.trakt-card-action-bar)::before {
      opacity: 1;
    }
  }
</style>
