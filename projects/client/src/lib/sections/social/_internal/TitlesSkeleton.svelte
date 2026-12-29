<script lang="ts">
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";

  const POSTER_COUNT = 6;
</script>

<div class="trakt-titles-skeleton" aria-hidden="true">
  <Skeleton width="var(--ni-80)" height="var(--ni-20)" />
  <div class="skeleton-posters">
    {#each { length: POSTER_COUNT }, index (index)}
      <div class="skeleton-title">
        <div class="skeleton-poster">
          <Skeleton width="100%" height="100%" />
        </div>
        <Skeleton width="80%" height="var(--ni-16)" />
        <Skeleton width="55%" height="var(--ni-12)" />
      </div>
    {/each}
  </div>
</div>

<style>
  .trakt-titles-skeleton {
    display: flex;
    flex-direction: column;
    gap: var(--gap-s);
    padding-block: var(--gap-xs);

    .skeleton-posters {
      display: grid;
      grid-template-columns: var(--shared-poster-columns);
      gap: var(--gap-m) var(--gap-s);
    }

    .skeleton-title {
      display: flex;
      flex-direction: column;
      gap: var(--gap-xs);
    }

    .skeleton-poster {
      aspect-ratio: 2 / 3;
      overflow: hidden;
      border-radius: var(--border-radius-m);
    }
  }
</style>
