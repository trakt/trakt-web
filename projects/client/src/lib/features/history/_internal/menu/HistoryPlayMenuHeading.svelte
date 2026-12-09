<script lang="ts">
  import type { HistoryEntry } from "$lib/sections/lists/stores/models/HistoryEntry.ts";
  import { toHistoryPlayHeading } from "./toHistoryPlayHeading.ts";

  const { entries }: { entries: ReadonlyArray<HistoryEntry> } = $props();

  const heading = $derived(toHistoryPlayHeading(entries));
</script>

<div class="history-play-menu-header">
  <p class="bold ellipsis">{heading.title}</p>
  {#if heading.subtitle}
    <p class="secondary ellipsis">{heading.subtitle}</p>
  {/if}
</div>

<style>
  .history-play-menu-header {
    display: flex;
    flex-direction: column;
    gap: var(--ni-2);

    padding: var(--ni-12) var(--ni-16);
    border-block-end: var(--ni-1) solid var(--color-option-list-separator);
  }
</style>
