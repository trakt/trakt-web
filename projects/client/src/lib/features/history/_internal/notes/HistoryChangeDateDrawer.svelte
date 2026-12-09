<script lang="ts">
  import { useActionToast } from "$lib/features/action-toast/useActionToast.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import HistorySlotDrawer from "$lib/sections/media-actions/mark-as-watched/_internal/HistorySlotDrawer.svelte";
  import { toHistoryPlayHeading } from "../menu/toHistoryPlayHeading.ts";
  import {
    type HistoryChangeDateEntry,
    historyChangeDateStore,
  } from "./historyChangeDateStore.ts";
  import { useChangePlayDate } from "./useChangePlayDate.ts";
  import { useHistoryNotes } from "./useHistoryNotes.ts";

  const { notify } = useActionToast();
  const { change } = useChangePlayDate();
  const notes = useHistoryNotes();

  const { entry }: { entry: HistoryChangeDateEntry } = $props();

  const heading = $derived(toHistoryPlayHeading([entry]));

  const toMessage = (result: Awaited<ReturnType<typeof change>>) => {
    if (result === "failed") return m.text_history_date_change_failed();

    return result === "note-not-moved"
      ? m.text_history_date_note_not_moved()
      : m.text_history_date_changed();
  };

  const handleConfirm = async (watchedAt: Date) => {
    const result = await change({
      entry,
      watchedAt,
      note: $notes.get(entry.id),
    });

    notify({
      message: toMessage(result),
      variant: result === "failed" ? "error" : "default",
    });
    if (result !== "failed") historyChangeDateStore.close();
  };
</script>

  <HistorySlotDrawer
    title={heading.title}
    metaInfo={heading.subtitle ?? undefined}
    onClose={historyChangeDateStore.close}
    onConfirm={handleConfirm}
    confirm={{
      text: m.button_text_change_date_confirm(),
      label: m.button_label_change_date_confirm({ title: heading.title }),
    }}
  />
