<script lang="ts">
  import type { Snippet } from "svelte";

  const { head, children }: { head: Snippet } & ChildrenProps = $props();
</script>

<div class="trakt-social-column">
  <div class="column-head">
    {@render head()}
  </div>

  <div class="column-body">
    {@render children()}
  </div>
</div>

<style>
  .trakt-social-column {
    --column-bleed: var(--social-column-bleed, var(--ni-0));

    display: flex;
    flex-direction: column;
    flex: 1;

    min-width: 0;
    min-height: 0;

    .column-head {
      display: flex;
      align-items: center;
      flex-shrink: 0;

      height: var(--ni-52);
    }

    .column-body {
      flex: 1;
      min-height: 0;
      overflow-y: var(--social-column-overflow, visible);

      margin-inline: calc(-1 * var(--column-bleed));
      padding-inline: var(--column-bleed);
      padding-block: var(--ni-20) var(--gap-m);
    }
  }
</style>
