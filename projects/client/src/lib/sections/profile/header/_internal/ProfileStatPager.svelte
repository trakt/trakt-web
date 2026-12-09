<script lang="ts">
  import SnapPager from "$lib/components/carousel/SnapPager.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import LeaderboardStatColumn from "./LeaderboardStatColumn.svelte";
  import LifetimeStatColumn from "./LifetimeStatColumn.svelte";
  import MonthStatColumn from "./MonthStatColumn.svelte";
  import NewFavesStatColumn from "./NewFavesStatColumn.svelte";
  import SocialStatColumn from "./SocialStatColumn.svelte";

  type StatPage = "stats" | "circle" | "social";

  const { slug, hasStats }: { slug: string; hasStats: boolean } = $props();

  const pages = $derived<StatPage[]>(
    hasStats ? ["stats", "circle", "social"] : ["circle", "social"],
  );
</script>

<div class="trakt-profile-stat-pager">
  <SnapPager
    items={pages}
    pageLabel={(page) => m.button_label_profile_stats_page({ page })}
  >
    {#snippet item(page)}
      <div class="stat-page">
        {#if page === "stats"}
          <MonthStatColumn {slug} />
          <LifetimeStatColumn {slug} />
        {:else if page === "circle"}
          <NewFavesStatColumn {slug} />
          <RenderFor audience="authenticated">
            <LeaderboardStatColumn {slug} />
          </RenderFor>
        {:else}
          <SocialStatColumn {slug} />
        {/if}
      </div>
    {/snippet}
  </SnapPager>
</div>

<style lang="scss">
  .trakt-profile-stat-pager {
    --snap-pager-gap: var(--ni-6);

    align-self: stretch;
    min-inline-size: 0;
  }

  .stat-page {
    display: flex;
    justify-content: center;
    gap: calc(var(--ni-20) + var(--ni-2));

    text-align: start;
  }
</style>
