<script lang="ts">
  import type { HistoryEntry } from "$lib/sections/lists/stores/models/HistoryEntry.ts";
  import { useHistoryComments } from "./useHistoryComments.ts";

  const { entry }: { entry: HistoryEntry } = $props();

  const count = $derived(useHistoryComments(entry));
</script>

{#if $count}
  <span class="history-row-comment-count bold">{$count}</span>
{/if}

<style>
  .history-row-comment-count {
    font-size: var(--font-size-text-small);
    font-variant-numeric: tabular-nums;
  }
</style>
