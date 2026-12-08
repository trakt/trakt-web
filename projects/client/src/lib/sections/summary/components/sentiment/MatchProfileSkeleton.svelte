<script lang="ts">
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import MatchTierLadder from "./_internal/MatchTierLadder.svelte";

  const { size = "drawer" }: { size?: "small" | "drawer" } = $props();
</script>

<div class="trakt-match-profile-skeleton" data-size={size} aria-hidden="true">
  <div class="skeleton-score">
    <span class="skeleton-orbit">
      <Skeleton height="100%" radius="50%" />
    </span>
    <div class="skeleton-heading">
      <Skeleton width="var(--ni-80)" height="var(--ni-16)" />
      <Skeleton width="70%" height="var(--ni-14)" />
    </div>
  </div>

  {#if size !== "small"}
    <MatchTierLadder score={null} kind="match" />
  {/if}
</div>

<style>
  .trakt-match-profile-skeleton {
    --skeleton-orbit-size: var(--ni-96);

    display: flex;
    flex-direction: column;
    gap: var(--gap-m);

    &[data-size="small"] {
      --skeleton-orbit-size: var(--ni-44);
    }
  }

  .skeleton-score {
    display: flex;
    align-items: center;
    gap: var(--gap-s);

    [data-size="small"] & {
      gap: var(--gap-xs);
    }
  }

  .skeleton-orbit {
    display: block;
    flex-shrink: 0;

    width: var(--skeleton-orbit-size);
    height: var(--skeleton-orbit-size);

    [data-size="drawer"] & {
      margin-block: var(--ni-10);
    }
  }

  .skeleton-heading {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xxs);
    flex: 1;
    min-width: 0;
  }
</style>
