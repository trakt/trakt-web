<script lang="ts">
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import ThreadItemCardSkeleton from "./ThreadItemCardSkeleton.svelte";

  const SKELETON_COUNT = 4;
</script>

<div class="trakt-thread-group-skeleton" aria-hidden="true">
  <div class="group-label">
    <Skeleton width="var(--ni-80)" height="var(--ni-12)" />
  </div>

  {#each { length: SKELETON_COUNT }, index (index)}
    <ThreadItemCardSkeleton direction={index % 2 === 0 ? "received" : "sent"} />
  {/each}
</div>

<style>
  .trakt-thread-group-skeleton {
    display: flex;
    flex-direction: column;
    gap: var(--gap-m);

    .group-label {
      align-self: center;
    }
  }
</style>
