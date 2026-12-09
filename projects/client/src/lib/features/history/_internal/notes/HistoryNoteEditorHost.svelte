<script lang="ts">
  import type { HistoryEntry } from "$lib/sections/lists/stores/models/HistoryEntry.ts";
  import HistoryNoteEditor from "./HistoryNoteEditor.svelte";
  import { useHistoryNotes } from "./useHistoryNotes.ts";

  const { entry, onClose }: { entry: HistoryEntry; onClose: () => void } =
    $props();

  const notes = useHistoryNotes();
</script>

<HistoryNoteEditor {entry} note={$notes.get(entry.id)} {onClose} />
