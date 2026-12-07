<script lang="ts">
  import { shareSheetStore } from "./_internal/shareSheetStore";
  import ShareSheet from "./ShareSheet.svelte";
</script>

{#if $shareSheetStore}
  <ShareSheet {...$shareSheetStore} onClose={shareSheetStore.close} />
{/if}
