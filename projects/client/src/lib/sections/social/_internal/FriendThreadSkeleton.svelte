<script lang="ts">
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import ThreadGroupSkeleton from "./ThreadGroupSkeleton.svelte";
</script>

<div class="trakt-friend-thread-skeleton" aria-hidden="true">
  <div class="thread-header">
    <Skeleton width="var(--ni-44)" height="var(--ni-44)" radius="50%" />
    <Skeleton width="40%" height="var(--ni-20)" />
  </div>

  <ThreadGroupSkeleton />
</div>

<style>
  .trakt-friend-thread-skeleton {
    display: flex;
    flex-direction: column;
    gap: var(--gap-m);

    width: min(100%, 47rem);
    margin-inline: auto;

    .thread-header {
      display: flex;
      align-items: center;
      gap: var(--gap-s);

      padding-block: var(--gap-xs) var(--gap-s);
    }
  }
</style>
