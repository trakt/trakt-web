<script lang="ts">
  import { m } from "$lib/features/i18n/messages";
  import MediaStat from "./MediaStat.svelte";
  import type { MediaStatsLayout } from "./MediaStatsLayout.ts";

  const { layout = "panel" }: { layout?: MediaStatsLayout } = $props();
</script>

<div class="trakt-media-stats" data-layout={layout}>
  <MediaStat value={0} text={m.stat_text_plays()} isLoading {layout} />
  <MediaStat value={0} text={m.stat_text_watchers()} isLoading {layout} />
  <MediaStat value={0} text={m.stat_text_lists()} isLoading {layout} />
</div>

<style lang="scss">
  /* Panel: the stats drawers' bento, two to a row; an odd last one spans. */
  .trakt-media-stats {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--ni-8);

    > :global(:last-child:nth-child(odd)) {
      grid-column: 1 / -1;
    }

    &[data-layout="band"] {
      grid-template-columns: none;
      grid-auto-flow: column;
      grid-auto-columns: minmax(0, 1fr);
      gap: 0;

      > :global(:last-child:nth-child(odd)) {
        grid-column: auto;
      }

      > :global(.trakt-media-stat + .trakt-media-stat) {
        border-inline-start: var(--ni-1) solid var(--color-hairline);
      }
    }
  }
</style>
