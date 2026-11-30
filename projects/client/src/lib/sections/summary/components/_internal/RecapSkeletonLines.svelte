<script lang="ts">
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import type { RecapSkeletonLinesProps } from "./RecapSkeletonLinesProps.ts";

  const {
    leadWidths = [],
    restWidths,
    isRestSpaced = false,
  }: RecapSkeletonLinesProps = $props();
</script>

{#if leadWidths.length > 0}
  <div class="skeleton-lead">
    {#each leadWidths as width, index (index)}
      <div class="skeleton-lead-line">
        <Skeleton {width} height="var(--ni-20)" />
      </div>
    {/each}
  </div>
{/if}
<div class="skeleton-rest" class:is-spaced={isRestSpaced}>
  {#each restWidths as width, index (index)}
    <div class="skeleton-rest-line">
      <Skeleton {width} height="var(--ni-14)" />
    </div>
  {/each}
</div>

<style lang="scss">
  .skeleton-lead-line {
    display: flex;
    align-items: center;
    height: var(--ni-28);
  }

  .skeleton-rest.is-spaced {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xxs);
  }

  .skeleton-rest-line {
    display: flex;
    align-items: center;
    height: var(--ni-22);
  }
</style>
