<script lang="ts">
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
</script>

<div class="trakt-watch-with-picker-row-skeleton">
  <Skeleton width="var(--ni-44)" height="var(--ni-44)" radius="50%" />
  <span class="row-name"><Skeleton width="55%" height="var(--ni-16)" /></span>
  <Skeleton width="var(--ni-24)" height="var(--ni-24)" radius="50%" />
</div>

<style>
  .trakt-watch-with-picker-row-skeleton {
    display: flex;
    align-items: center;
    gap: var(--gap-s);

    height: var(--ni-64);
    padding-inline: var(--ni-12);
    box-sizing: border-box;

    .row-name {
      flex: 1;
      min-width: 0;
    }
  }
</style>
