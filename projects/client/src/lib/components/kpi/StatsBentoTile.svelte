<script lang="ts">
  import type { StatsBentoTileProps } from "./StatsBentoTileProps.ts";

  const { span = "half", children, aside, chart }: StatsBentoTileProps =
    $props();
</script>

<div class="trakt-stats-bento-tile" data-span={span}>
  <div class="bento-tile-head">
    <div class="bento-tile-figure">{@render children()}</div>
    {#if aside}
      <div class="bento-tile-aside">{@render aside()}</div>
    {/if}
  </div>

  {#if chart}
    {@render chart()}
  {/if}
</div>

<style lang="scss">
  .trakt-stats-bento-tile {
    /* Empty bar tracks sit on the tile's own wash, so they need one of
       their own to read. */
    --distribution-bar-track: color-mix(
      in srgb,
      var(--color-foreground) 10%,
      transparent
    );

    display: flex;
    flex-direction: column;
    gap: var(--ni-12);
    min-inline-size: 0;

    /* A scrolling row sizes its tiles to its slots; a grid leaves them be. */
    inline-size: var(--width-bento-tile, auto);
    block-size: var(--height-bento-tile, auto);
    box-sizing: border-box;
    flex-shrink: 0;

    padding: var(--ni-16);
    border-radius: var(--border-radius-l);
    background-color: var(
      --bento-tile-background,
      color-mix(in srgb, var(--color-foreground) 5%, transparent)
    );
    box-shadow: inset 0 0 0 var(--ni-1) var(--bento-tile-ring, transparent);
    transition: background-color var(--transition-increment) ease-in-out;

    &[data-span="full"] {
      grid-column: 1 / -1;
    }
  }

  .bento-tile-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--ni-12);
  }

  /* Without a chart the figure owns the tile, so a tile taller than its
     content (a fixed-height row) can lay the figure out over the whole of it. */
  .bento-tile-head:only-child {
    flex: 1 1 auto;
  }

  .bento-tile-figure {
    flex: 1 1 auto;
    align-self: stretch;
    min-inline-size: 0;
  }

  .bento-tile-aside {
    flex: none;
  }
</style>
