<script lang="ts">
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
</script>

<div class="trakt-thread-item-card-skeleton" aria-hidden="true">
  <Skeleton
    width="var(--ni-64)"
    height="var(--ni-96)"
    radius="var(--border-radius-s)"
  />

  <div class="card-text">
    <Skeleton width="var(--ni-40)" height="var(--ni-12)" />
    <Skeleton width="60%" height="var(--ni-16)" />
    <Skeleton width="40%" height="var(--ni-12)" />
    <Skeleton width="50%" height="var(--ni-12)" />
  </div>
</div>

<style>
  .trakt-thread-item-card-skeleton {
    display: flex;
    gap: var(--gap-m);

    padding: var(--ni-12);
    box-sizing: border-box;
    border-radius: var(--border-radius-l);
    background-color: var(--color-card-background);

    .card-text {
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: var(--gap-xs);
      flex: 1;
      min-width: 0;
    }
  }
</style>
