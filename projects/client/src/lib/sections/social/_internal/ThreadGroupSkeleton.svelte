<script lang="ts">
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import ThreadItemCardSkeleton from "./ThreadItemCardSkeleton.svelte";

  const SKELETON_COUNT = 4;
</script>

<div class="trakt-thread-group-skeleton" aria-hidden="true">
  <Skeleton width="var(--ni-80)" height="var(--ni-12)" />

  {#each { length: SKELETON_COUNT }, index (index)}
    <ThreadItemCardSkeleton />
  {/each}
</div>

<style>
  .trakt-thread-group-skeleton {
    display: flex;
    flex-direction: column;
    gap: var(--gap-s);
  }
</style>
