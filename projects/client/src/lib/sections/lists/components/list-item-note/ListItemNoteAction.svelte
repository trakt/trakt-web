<script lang="ts">
  import DropdownItem from "$lib/components/dropdown/DropdownItem.svelte";
  import NotesIcon from "$lib/components/icons/NotesIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { ListItemNoteTarget } from "$lib/features/notes/models/ListItemNoteTarget";
  import { useListItemNoteDrawer } from "$lib/features/notes/useListItemNoteDrawer";
  import ListItemNoteDeleteAction from "./ListItemNoteDeleteAction.svelte";

  const { target }: { target: ListItemNoteTarget } = $props();

  const { open } = useListItemNoteDrawer();

  const hasNote = $derived(Boolean(target.notes?.trim()));

  const text = $derived.by(() => {
    if (!target.canEdit) return m.button_text_read_note();
    return hasNote
      ? m.button_text_edit_list_item_note()
      : m.button_text_add_note();
  });

  const label = $derived.by(() => {
    if (!target.canEdit)
      return m.button_label_read_note({ title: target.title });
    return hasNote
      ? m.button_label_edit_list_item_note({ title: target.title })
      : m.button_label_add_note({ title: target.title });
  });
</script>

{#if target.canEdit || hasNote}
  <DropdownItem {label} onclick={() => open(target)}>
    {text}

    {#snippet icon()}
      <NotesIcon />
    {/snippet}
  </DropdownItem>
{/if}

{#if target.canEdit && hasNote}
  <ListItemNoteDeleteAction {target} />
{/if}
