<script lang="ts">
  import { m } from "$lib/features/i18n/messages";
  import type { MediaDetailsProps } from "../MediaDetailsProps";
  import MediaStat from "./MediaStat.svelte";
  import type { MediaStatsLayout } from "./MediaStatsLayout.ts";
  import { useStats } from "./useStats";

  const {
    layout = "panel",
    ...props
  }: MediaDetailsProps & {
    layout?: MediaStatsLayout;
  } = $props();

  const { stats, isLoading } = $derived(useStats(props));
</script>

<div class="trakt-media-stats" data-layout={layout}>
  <MediaStat
    value={$stats.plays}
    text={m.stat_text_plays()}
    isLoading={$isLoading}
    {layout}
  />

  <MediaStat
    value={$stats.watchers}
    text={m.stat_text_watchers()}
    isLoading={$isLoading}
    {layout}
  />

  <MediaStat
    value={$stats.lists}
    text={m.stat_text_lists()}
    isLoading={$isLoading}
    {layout}
  />

  {#if "favorited" in $stats}
    <MediaStat
      value={$stats.favorited}
      text={m.stat_text_favorited()}
      isLoading={$isLoading}
      {layout}
    />
  {/if}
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
