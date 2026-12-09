<script lang="ts">
  import HistoryChangeDateDrawer from "./HistoryChangeDateDrawer.svelte";
  import { historyChangeDateStore } from "./historyChangeDateStore.ts";
</script>

{#if $historyChangeDateStore}
  <HistoryChangeDateDrawer entry={$historyChangeDateStore} />
{/if}
