<script lang="ts">
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
</script>

<div class="trakt-friend-row-skeleton" aria-hidden="true">
  <Skeleton width="var(--ni-44)" height="var(--ni-44)" radius="50%" />

  <div class="friend-text">
    <Skeleton width="55%" height="var(--ni-16)" />
    <Skeleton width="75%" height="var(--ni-12)" />
  </div>
</div>

<style>
  .trakt-friend-row-skeleton {
    display: flex;
    align-items: center;
    gap: var(--gap-s);

    height: var(--ni-64);
    padding-inline: var(--ni-12);
    box-sizing: border-box;

    .friend-text {
      display: flex;
      flex-direction: column;
      gap: var(--gap-xs);
      flex: 1;
      min-width: 0;
    }
  }
</style>
