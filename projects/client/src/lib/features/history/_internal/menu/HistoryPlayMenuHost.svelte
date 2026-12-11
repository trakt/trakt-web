<script lang="ts">
  import type { HistoryEntry } from "$lib/sections/lists/stores/models/HistoryEntry.ts";
  import type { HistoryPlayMenuActions } from "../notes/HistoryPlayMenuActions.ts";
  import { historyPlayMenuContextAccessors } from "../notes/historyPlayMenuContextAccessors.ts";
  import { useHistoryNotes } from "../notes/useHistoryNotes.ts";
  import HistoryPlayMenu from "./HistoryPlayMenu.svelte";
  import type { HistoryPlayMenuItemId } from "./HistoryPlayMenuItemId.ts";

  const NOOP_ACTIONS: HistoryPlayMenuActions = {
    editNote: () => {},
    share: () => {},
  };

  const {
    entries,
    isLive = false,
    inlineItems,
  }: {
    entries: ReadonlyArray<HistoryEntry>;
    isLive?: boolean;
    inlineItems?: ReadonlyArray<HistoryPlayMenuItemId>;
  } = $props();

  const actions = historyPlayMenuContextAccessors.find() ?? NOOP_ACTIONS;
  const notes = useHistoryNotes();

  const entry = $derived(entries.at(0));
</script>

{#if entry}
  <HistoryPlayMenu
    {entries}
    {isLive}
    {inlineItems}
    note={$notes.get(entry.id)}
    onShare={() => actions.share(entries)}
    onEditNote={() => actions.editNote(entry)}
  />
{/if}
