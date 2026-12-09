import type { Snippet } from 'svelte';

export type StatsBentoTileProps = {
  /** `full` spans both columns of the bento. Defaults to `half`. */
  span?: 'half' | 'full';
  children: Snippet;
  /** Sits at the inline end of the figure: a chip or a mini chart. */
  aside?: Snippet;
  /** Runs under the figure across the tile: a bar and its legend. */
  chart?: Snippet;
};
