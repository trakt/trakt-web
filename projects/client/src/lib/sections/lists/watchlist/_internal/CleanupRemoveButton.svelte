<script lang="ts">
  import ActionButton from "$lib/components/buttons/ActionButton.svelte";
  import DeleteIcon from "$lib/components/icons/DeleteIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";

  const {
    title,
    onRemove,
  }: {
    title: string;
    onRemove: () => void;
  } = $props();
</script>

<ActionButton
  label={m.button_label_cleanup_remove({ title })}
  color="red"
  size="small"
  style="ghost"
  onclick={onRemove}
>
  <DeleteIcon />
</ActionButton>
