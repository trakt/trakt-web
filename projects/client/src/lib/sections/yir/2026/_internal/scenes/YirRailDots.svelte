<script lang="ts">
  import type { YirRailProgress } from "./YirRailProgress.ts";

  const { progress }: { progress: YirRailProgress | null } = $props();

  const pages = $derived(
    Array.from({ length: progress?.pages ?? 0 }, (_, page) => page),
  );
</script>

{#if progress}
  <div class="trakt-yir-rail-dots" aria-hidden="true">
    {#each pages as page (page)}
      <span class="rail-dot" class:is-active={page === progress.active}></span>
    {/each}
  </div>
{/if}

<style lang="scss">
  .trakt-yir-rail-dots {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: var(--ni-6);

    .rail-dot {
      inline-size: var(--ni-4);
      block-size: var(--ni-4);
      border-radius: var(--border-radius-xxl);
      background: var(--color-yir-separator);
      transition:
        inline-size var(--yir-t-quick) var(--yir-ease),
        background-color var(--yir-t-quick) var(--yir-ease);

      &.is-active {
        inline-size: var(--ni-20);
        background: var(--color-yir-accent);
      }
    }
  }
</style>
