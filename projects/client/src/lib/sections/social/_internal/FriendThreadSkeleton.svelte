<script lang="ts">
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import SocialColumn from "./SocialColumn.svelte";
  import ThreadGroupSkeleton from "./ThreadGroupSkeleton.svelte";
</script>

<div class="trakt-friend-thread-skeleton" aria-hidden="true">
  <SocialColumn>
    {#snippet head()}
      <div class="thread-header">
        <Skeleton width="var(--ni-36)" height="var(--ni-36)" radius="50%" />
        <Skeleton width="40%" height="var(--ni-20)" />
      </div>
    {/snippet}

    <ThreadGroupSkeleton />
  </SocialColumn>
</div>

<style>
  .trakt-friend-thread-skeleton {
    display: flex;
    flex-direction: column;
    flex: 1;

    min-height: 0;

    .thread-header {
      display: flex;
      align-items: center;
      gap: var(--gap-s);

      width: 100%;
    }
  }
</style>
