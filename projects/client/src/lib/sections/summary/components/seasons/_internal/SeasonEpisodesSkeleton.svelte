<script lang="ts">
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";

  const { count }: { count: number } = $props();

  const rows = $derived(Array.from({ length: count }, (_, index) => index));
</script>

<!-- One row per episode on the minimal card's own measure (a 96px row, a 16:9
     still inset 4px), so the list does not change height when it lands. -->
<div class="season-episodes-skeleton" aria-hidden="true">
  {#each rows as row (row)}
    <div class="season-episodes-skeleton-row">
      <Skeleton
        width="calc(var(--height-summary-card-cover-compact) * 16 / 9)"
        height="var(--height-summary-card-cover-compact)"
        radius="var(--border-radius-m)"
      />
      <div class="season-episodes-skeleton-text">
        <Skeleton width="60%" height="var(--ni-14)" />
        <Skeleton width="30%" height="var(--ni-12)" />
      </div>
    </div>
  {/each}
</div>

<style lang="scss">
  .season-episodes-skeleton {
    display: flex;
    flex-direction: column;
    gap: var(--gap-s);
  }

  .season-episodes-skeleton-row {
    display: flex;
    align-items: center;
    gap: var(--gap-s);

    box-sizing: border-box;
    height: var(--height-summary-card-compact);
    padding: calc(
        (var(--height-summary-card-compact) - var(--height-summary-card-cover-compact)) /
          2
      )
      calc(
        (var(--height-summary-card-compact) - var(--height-summary-card-cover-compact)) /
          2
      );
  }

  .season-episodes-skeleton-text {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: var(--gap-xs);
    min-width: 0;
  }
</style>
