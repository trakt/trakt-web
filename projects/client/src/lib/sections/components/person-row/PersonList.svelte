<script lang="ts">
  import type { Snippet } from "svelte";

  const { children }: { children: Snippet } = $props();
</script>

<!--
  The rows share the list's columns (subgrid), so the trailing column is as
  wide as its widest item and every row's action lines up.
-->
<ul class="trakt-person-list">
  {@render children()}
</ul>

<style>
  .trakt-person-list {
    --font-size-person-name: var(--ni-16);
    --font-size-person-meta: calc(var(--ni-12) + var(--ni-1));

    margin: 0;
    padding: 0;
    list-style: none;

    display: grid;
    grid-template-columns: auto minmax(0, 1fr) max-content;
    row-gap: var(--gap-xxs);
  }
</style>
