<script lang="ts">
  import type { Snippet } from "svelte";

  const {
    title,
    action,
    children,
  }: { title: string; action?: Snippet } & ChildrenProps = $props();
</script>

<section class="trakt-filter-section">
  {#if action}
    <div class="section-head">
      <span class="section-title tag secondary uppercase">{title}</span>
      {@render action()}
    </div>
  {:else}
    <span class="section-title tag secondary uppercase">{title}</span>
  {/if}

  {@render children()}
</section>

<style>
  .trakt-filter-section {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xs);

    .section-title {
      padding-inline-start: var(--ni-16);
      letter-spacing: var(--ni-1);
    }

    .section-head {
      display: flex;
      align-items: center;
      gap: var(--gap-xxs);
    }
  }
</style>
