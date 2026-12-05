<script lang="ts">
  const {
    children,
    surface,
  }: ChildrenProps & { surface: "poster" | "summary" } = $props();
</script>

<div class="trakt-card-top-action" data-surface={surface}>
  {@render children()}
</div>

<style>
  /* Outside the card link so the icon can be a button; beside the 32px ⋯ corner, turning with the action bar on flip. */
  .trakt-card-top-action {
    position: absolute;
    top: 0;
    inset-inline: 0;
    z-index: var(--layer-floating);

    display: flex;
    justify-content: flex-end;
    padding-inline-end: var(--ni-32);

    transform-origin: 50%
      calc(var(--height-override-card-cover, var(--height-card-cover)) / 2);
    transform: var(--transform-card-action-bar, none);

    pointer-events: none;

    :global(> *) {
      pointer-events: auto;
    }

    /* Matches the ⋯ button over poster art, in both themes. */
    &[data-surface="poster"] {
      --color-card-top-action: var(--shade-10);
      --filter-card-top-action: drop-shadow(
        0 0 var(--ni-4) var(--color-shadow)
      );
      --color-card-top-action-hover: var(--purple-900);
      --color-card-top-action-hover-background: var(--shade-10);
    }
  }

  /* Without a ⋯ menu (signed out, edit mode, no actions) the icon takes the corner. */
  :global(.trakt-card:not(:has(.trakt-card-action-bar))) .trakt-card-top-action {
    padding-inline-end: 0;
  }

  /* Flipped, the icon sits on the themed card back, so it drops back to the button's themed defaults. */
  :global(.trakt-media-hover-card.is-flipped)
    .trakt-card-top-action[data-surface="poster"] {
    --color-card-top-action: initial;
    --filter-card-top-action: initial;
    --color-card-top-action-hover: initial;
    --color-card-top-action-hover-background: initial;
  }
</style>
