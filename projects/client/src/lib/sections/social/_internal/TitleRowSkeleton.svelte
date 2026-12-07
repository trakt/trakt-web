<script lang="ts">
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
</script>

<div class="trakt-title-row-skeleton" aria-hidden="true">
  <Skeleton
    width="var(--ni-44)"
    height="calc(var(--ni-44) * 1.5)"
    radius="var(--border-radius-s)"
  />

  <div class="title-text">
    <Skeleton width="30%" height="var(--ni-10)" />
    <Skeleton width="60%" height="var(--ni-16)" />
    <Skeleton width="70%" height="var(--ni-16)" />
  </div>
</div>

<style>
  .trakt-title-row-skeleton {
    display: flex;
    align-items: center;
    gap: var(--gap-s);

    padding: var(--ni-8) var(--ni-12);
    box-sizing: border-box;

    .title-text {
      display: flex;
      flex-direction: column;
      gap: var(--gap-xs);
      flex: 1;
      min-width: 0;
    }
  }
</style>
