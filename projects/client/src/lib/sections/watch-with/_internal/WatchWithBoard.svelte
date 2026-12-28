<script lang="ts">
  import type { Snippet } from "svelte";

  const { children }: { children: Snippet } = $props();
</script>

<div class="trakt-watch-with-board">
  {@render children()}
</div>

<style>
  .trakt-watch-with-board {
    display: flex;
    flex-direction: column;
    gap: var(--gap-m);

    @container watch-with (min-width: 44rem) {
      flex: 1;
      gap: var(--gap-l);
    }
  }
</style>
