<script lang="ts">
  import { useDangerButton } from "$lib/components/buttons/_internal/useDangerButton";
  import DropdownItem from "$lib/components/dropdown/DropdownItem.svelte";
  import DeleteIcon from "$lib/components/icons/DeleteIcon.svelte";
  import { useActionToast } from "$lib/features/action-toast/useActionToast.ts";
  import { ConfirmationType } from "$lib/features/confirmation/models/ConfirmationType";
  import { useConfirm } from "$lib/features/confirmation/useConfirm";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { ListItemNoteTarget } from "$lib/features/notes/models/ListItemNoteTarget";
  import { useSaveListItemNote } from "$lib/features/notes/useSaveListItemNote";

  const { target }: { target: ListItemNoteTarget } = $props();

  const { saveNote, isSaving } = useSaveListItemNote();
  const { confirm } = useConfirm();
  const { notify } = useActionToast();

  const deleteNote = async () => {
    const isDeleted = await saveNote({ target, notes: "" });
    if (isDeleted) return;

    notify({ message: m.action_toast_action_failed(), variant: "error" });
  };

  const {
    color,
    variant: _,
    ...events
  } = $derived(useDangerButton({ isActive: true, color: "default" }));

  const confirmDelete = $derived(
    confirm({
      type: ConfirmationType.DeleteNote,
      onConfirm: deleteNote,
    }),
  );

  const buttonProps: Omit<ButtonProps, "children"> = $derived({
    label: m.button_label_delete_list_item_note({ title: target.title }),
    color: $color,
    onclick: confirmDelete,
    disabled: $isSaving,
    ...events,
  });
</script>

<DropdownItem {...buttonProps}>
  {m.button_text_delete_list_item_note()}

  {#snippet icon()}
    <DeleteIcon />
  {/snippet}
</DropdownItem>
