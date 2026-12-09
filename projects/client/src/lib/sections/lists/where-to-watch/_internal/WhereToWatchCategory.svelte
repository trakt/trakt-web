<script lang="ts">
  import type { Snippet } from "svelte";

  type WhereToWatchCategoryProps = {
    title?: string;
    count?: number;
    end?: Snippet;
  } & ChildrenProps;

  const { title, count, end, children }: WhereToWatchCategoryProps = $props();
</script>

<section class="trakt-where-to-watch-category">
  {#if title}
    <div class="category-head">
      <h2 class="secondary">
        {title}
        {#if count}
          <span class="category-count">· {count}</span>
        {/if}
      </h2>
      {#if end}
        {@render end()}
      {/if}
    </div>
  {/if}

  <div class="category-list">
    {@render children()}
  </div>
</section>

<style lang="scss">
  .trakt-where-to-watch-category {
    display: flex;
    flex-direction: column;
  }

  :global(.trakt-where-to-watch-category + .trakt-where-to-watch-category) {
    margin-block-start: var(--ni-20);
    padding-block-start: var(--ni-20);
    border-block-start: var(--ni-1) solid
      color-mix(in srgb, var(--color-foreground) 8%, transparent);
  }

  .category-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-block-end: var(--gap-xs);

    h2 {
      margin: 0;
      font-size: var(--ni-12);
      font-weight: 700;
      line-height: var(--ni-12);
      letter-spacing: 0.12em;
      text-transform: uppercase;
    }
  }

  /* Set on the span itself: the global sheet sizes every bare span. */
  .category-count {
    font: inherit;
    letter-spacing: inherit;
    opacity: 0.6;
  }

  .category-list {
    display: flex;
    flex-direction: column;
  }
</style>
