<script lang="ts">
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";

  const HOOK_LINE_WIDTHS = ["100%", "94%", "60%"];
  const ROW_PLACEHOLDERS = [0, 1, 2];
</script>

<div class="trakt-lore-skeleton" aria-hidden="true">
  <div class="skeleton-hook">
    {#each HOOK_LINE_WIDTHS as width (width)}
      <Skeleton {width} height="var(--ni-18)" />
    {/each}
  </div>

  <div class="skeleton-rows">
    <Skeleton width="var(--ni-128)" height="var(--ni-16)" />
    {#each ROW_PLACEHOLDERS as placeholder (placeholder)}
      <div class="skeleton-row">
        <Skeleton
          width="var(--ni-80)"
          height="var(--ni-56)"
          radius="var(--border-radius-m)"
        />
        <div class="skeleton-copy">
          <Skeleton width="60%" height="var(--ni-16)" />
          <Skeleton width="90%" height="var(--ni-14)" />
        </div>
      </div>
    {/each}
  </div>
</div>

<style lang="scss">
  .trakt-lore-skeleton {
    display: flex;
    flex-direction: column;
    gap: var(--ni-32);

    .skeleton-hook,
    .skeleton-rows,
    .skeleton-copy {
      display: flex;
      flex-direction: column;
      gap: var(--ni-10);
    }

    .skeleton-rows {
      gap: var(--gap-m);
    }

    .skeleton-row {
      display: flex;
      align-items: center;
      gap: var(--gap-s);
    }

    .skeleton-copy {
      flex: 1;
    }
  }
</style>
