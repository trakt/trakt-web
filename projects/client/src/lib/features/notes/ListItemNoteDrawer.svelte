<script lang="ts">
  import Drawer from "$lib/components/drawer/Drawer.svelte";
  import DismissibleError from "$lib/components/errors/DismissibleError.svelte";
  import Form from "$lib/components/form/Form.svelte";
  import FormTextArea from "$lib/components/form/FormTextArea.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { iffy } from "$lib/utils/function/iffy.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import { NOTE_CHARACTER_LIMIT } from "./_internal/constants/index.ts";
  import type { ListItemNoteTarget } from "./models/ListItemNoteTarget";
  import { useSaveListItemNote } from "./useSaveListItemNote";

  const {
    target,
    onClose,
  }: { target: ListItemNoteTarget; onClose: () => void } = $props();

  const initialNotes = iffy(() => target.notes ?? "");
  const hasNote = iffy(() => Boolean(target.notes?.trim()));

  let notes = $state(initialNotes);
  let hasUnexpectedError = $state(false);

  const { saveNote, isSaving } = useSaveListItemNote();

  const remaining = $derived(NOTE_CHARACTER_LIMIT - notes.trim().length);

  const handleSubmit = async () => {
    hasUnexpectedError = false;

    const isSaved = await saveNote({ target, notes });

    if (!isSaved) {
      hasUnexpectedError = true;
      return;
    }

    onClose();
  };
</script>

<Drawer
  {onClose}
  title={m.drawer_title_add_note()}
  size="auto"
  metaInfo={target.title}
>
  {#if target.canEdit}
    <Form
      onSubmit={handleSubmit}
      onCancel={onClose}
      disabled={notes.trim().length === 0 || remaining < 0 || $isSaving}
      confirmButtonText={hasNote
        ? m.button_text_save_note()
        : m.button_text_add_note()}
      confirmButtonLabel={hasNote
        ? m.button_label_save_note({ title: target.title })
        : m.button_label_add_note({ title: target.title })}
    >
      <div class="trakt-list-item-note-form">
        <FormTextArea
          placeholder={m.input_placeholder_note_list_item()}
          value={initialNotes}
          onChange={(value) => (notes = value)}
          disabled={$isSaving}
          autofocus
        >
          {#snippet actions()}
            <p
              class="list-item-note-count tag secondary no-wrap"
              class:is-over={remaining < 0}
              aria-live="polite"
            >
              {m.text_note_characters_left({ count: remaining })}
            </p>
          {/snippet}
        </FormTextArea>

        {#if hasUnexpectedError}
          <DismissibleError
            message={m.error_text_unexpected_notes_error()}
            href={UrlBuilder.github.reportIssue()}
            onDismiss={() => (hasUnexpectedError = false)}
          />
        {/if}
      </div>
    </Form>
  {:else}
    <p class="trakt-list-item-note-text">{target.notes}</p>
  {/if}
</Drawer>

<style>
  .trakt-list-item-note-form {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xs);
  }

  .list-item-note-count {
    margin-inline-start: auto;
    padding: 0 var(--ni-4);
    font-variant-numeric: tabular-nums;

    transition: color var(--transition-increment) ease-in-out;

    &.is-over {
      color: var(--color-input-error);
    }
  }

  .trakt-list-item-note-text {
    white-space: pre-line;
    overflow-wrap: anywhere;
  }
</style>
