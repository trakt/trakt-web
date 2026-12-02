<script lang="ts">
  import { listItemNoteDrawerStore } from "./_internal/listItemNoteDrawerStore";
  import ListItemNoteDrawer from "./ListItemNoteDrawer.svelte";
</script>

{#if $listItemNoteDrawerStore}
  <ListItemNoteDrawer
    target={$listItemNoteDrawerStore}
    onClose={listItemNoteDrawerStore.close}
  />
{/if}
