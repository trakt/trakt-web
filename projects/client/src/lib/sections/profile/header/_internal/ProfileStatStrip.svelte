<script lang="ts">
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import LeaderboardStatColumn from "./LeaderboardStatColumn.svelte";
  import LifetimeStatColumn from "./LifetimeStatColumn.svelte";
  import MonthStatColumn from "./MonthStatColumn.svelte";
  import NewFavesStatColumn from "./NewFavesStatColumn.svelte";
  import SocialStatColumn from "./SocialStatColumn.svelte";

  const { slug, hasStats }: { slug: string; hasStats: boolean } = $props();
</script>

<div class="trakt-profile-stat-strip">
  {#if hasStats}
    <MonthStatColumn {slug} />
    <LifetimeStatColumn {slug} />
  {/if}
  <NewFavesStatColumn {slug} />
  <RenderFor audience="authenticated">
    <LeaderboardStatColumn {slug} />
  </RenderFor>
  <SocialStatColumn {slug} />
</div>

<style lang="scss">
  // Equal shares of the row, like the summary header's columns, but never
  // narrower than a column's own content. The gap gives way first: it is the
  // summary's 32px from 1440 up and shrinks to 12px by 1024, where five
  // columns leave no room to spare.
  .trakt-profile-stat-strip {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(max-content, 1fr);
    column-gap: clamp(var(--ni-12), 5vw - var(--ni-40), var(--ni-32));
  }
</style>
