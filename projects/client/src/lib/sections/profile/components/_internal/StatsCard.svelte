<script lang="ts">
  import type { StatsCardProps } from "./StatsCardProps.ts";
  import WatchStats from "./WatchStats.svelte";

  const { title, stats, isLoading, action, footer }: StatsCardProps = $props();
</script>

<div class="trakt-stats-card">
  <div class="trakt-stats-card-header">
    <span class="secondary bold">{title}</span>
    {#if action}
      <div class="trakt-stats-card-action">
        {@render action()}
      </div>
    {/if}
  </div>
  <div class="trakt-stats-card-content">
    <div class="trakt-stats-card-body">
      <WatchStats {stats} {isLoading} size="large" />
    </div>
    {@render footer()}
  </div>
</div>

<style lang="scss">
  .trakt-stats-card,
  .trakt-stats-card-content {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xs);
  }

  .trakt-stats-card {
    position: relative;
    height: 100%;
    width: 100%;
    max-width: var(--ni-288);
  }

  .trakt-stats-card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--gap-s);
  }

  .trakt-stats-card-action {
    display: flex;
    align-items: center;
    height: 0;
  }

  .trakt-stats-card-content {
    flex-grow: 1;
    justify-content: space-between;
  }

  .trakt-stats-card-body {
    flex-grow: 1;
    display: flex;
    align-items: center;
  }
</style>
