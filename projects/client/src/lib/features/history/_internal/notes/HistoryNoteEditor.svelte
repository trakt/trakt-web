<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import Modal from "$lib/components/dialogs/Modal.svelte";
  import FormTextArea from "$lib/components/form/FormTextArea.svelte";
  import NotesIcon from "$lib/components/icons/NotesIcon.svelte";
  import { languageTag } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import { NOTE_CHARACTER_LIMIT } from "$lib/features/notes/_internal/constants/index.ts";
  import type { HistoryNote } from "$lib/requests/models/HistoryNote.ts";
  import type { HistoryEntry } from "$lib/sections/lists/stores/models/HistoryEntry.ts";
  import { toHumanShortDate } from "$lib/utils/formatting/date/toHumanShortDate.ts";
  import { toHistoryPlayHeading } from "../menu/toHistoryPlayHeading.ts";
  import { useHistoryNoteActions } from "./useHistoryNoteActions.ts";

  type HistoryNoteEditorProps = {
    entry: HistoryEntry;
    note: HistoryNote | Nil;
    onClose: () => void;
  };

  const { entry, note, onClose }: HistoryNoteEditorProps = $props();

  const { saveNote, deleteNote, isSaving, isDeleting } =
    useHistoryNoteActions();

  const title = $derived(toHistoryPlayHeading([entry]).title);
  const subtitle = $derived(
    m.text_history_note_subtitle({
      title,
      date: toHumanShortDate(entry.watchedAt, languageTag()),
    }),
  );

  let notes = $state(note?.notes ?? "");

  const length = $derived(notes.trim().length);
  const isOverLimit = $derived(length > NOTE_CHARACTER_LIMIT);
  const isBusy = $derived($isSaving || $isDeleting);
  const canSave = $derived(length > 0 && !isOverLimit && !isBusy);

  const handleSave = async () => {
    const result = await saveNote({
      historyId: entry.id,
      notes,
      existing: note,
    });

    if (result === "saved") onClose();
  };

  const handleDelete = async () => {
    if (!note) return;

    const result = await deleteNote(note);
    if (result === "saved") onClose();
  };
</script>

<Modal {onClose}>
  <div class="trakt-history-note-editor">
    <div class="history-note-header">
      <NotesIcon />
      <h2 class="history-note-title">{m.text_history_note_title()}</h2>
      <p class="history-note-subtitle secondary ellipsis">{subtitle}</p>
      <span class="history-note-private bold">
        {m.text_history_note_only_you()}
      </span>
    </div>

    <FormTextArea
      value={notes}
      onChange={(value) => (notes = value)}
      placeholder={m.input_placeholder_history_note()}
      disabled={isBusy}
      rows={5}
      autofocus
    />

    <div class="history-note-footer">
      <p
        class="history-note-counter secondary"
        class:is-over-limit={isOverLimit}
      >
        {m.text_history_note_counter({
          count: length,
          limit: NOTE_CHARACTER_LIMIT,
        })}
      </p>

      <div class="history-note-actions">
        {#if note}
          <Button
            size="small"
            variant="primary"
            color="default"
            label={m.button_label_delete_history_note({ title })}
            disabled={isBusy}
            onclick={handleDelete}
          >
            {m.button_text_delete_note()}
          </Button>
        {/if}
        <div class="history-note-save">
          <Button
            size="small"
            variant="primary"
            color="custom"
            label={m.button_label_save_history_note({ title })}
            disabled={!canSave}
            onclick={handleSave}
          >
            {m.button_text_save_note()}
          </Button>
        </div>
      </div>
    </div>
  </div>
</Modal>

<style>
  .trakt-history-note-editor {
    display: flex;
    flex-direction: column;
    gap: var(--gap-m);
  }

  .history-note-header {
    display: flex;
    align-items: center;
    gap: var(--gap-xs);

    :global(svg) {
      flex-shrink: 0;
      width: var(--ni-20);
      height: var(--ni-20);
    }
  }

  .history-note-title {
    font-size: var(--font-size-title);
    font-weight: 800;
  }

  .history-note-subtitle {
    min-width: 0;
    flex: 1;
  }

  .history-note-private {
    flex-shrink: 0;

    padding: var(--ni-4) var(--ni-12);
    border-radius: var(--border-radius-pill);
    background-color: var(--color-background-cover-tag);

    font-size: var(--font-size-tag);
    color: var(--color-text-secondary);
    white-space: nowrap;
  }

  .history-note-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--gap-s);
  }

  .history-note-counter.is-over-limit {
    color: var(--red-600);
  }

  .history-note-save :global(.trakt-button) {
    --color-background-button: var(--shade-50);
    --color-foreground-button: var(--shade-900);
  }

  .history-note-actions {
    display: flex;
    align-items: center;
    gap: var(--gap-xs);
  }
</style>
