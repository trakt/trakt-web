<script lang="ts">
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import ThreadGroupSkeleton from "./ThreadGroupSkeleton.svelte";
</script>

<div class="trakt-friend-thread-skeleton" aria-hidden="true">
  <div class="thread-header">
    <Skeleton width="var(--ni-44)" height="var(--ni-44)" radius="50%" />

    <div class="thread-title">
      <Skeleton width="40%" height="var(--ni-20)" />
      <Skeleton width="25%" height="var(--ni-12)" />
    </div>
  </div>

  <ThreadGroupSkeleton />
</div>

<style>
  .trakt-friend-thread-skeleton {
    display: flex;
    flex-direction: column;
    gap: var(--gap-m);

    .thread-header {
      display: flex;
      align-items: center;
      gap: var(--gap-s);

      min-height: var(--ni-52);

      .thread-title {
        display: flex;
        flex-direction: column;
        gap: var(--gap-xs);
        flex: 1;
      }
    }
  }
</style>
