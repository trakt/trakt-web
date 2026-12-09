<script lang="ts">
  import RemoveFromHistoryButton from "$lib/components/buttons/remove-from-history/RemoveFromHistoryButton.svelte";
  import { ConfirmationType } from "$lib/features/confirmation/models/ConfirmationType";
  import { useConfirm } from "$lib/features/confirmation/useConfirm";
  import type { HistoryEntry } from "$lib/sections/lists/stores/models/HistoryEntry";
  import { useRemoveFromHistory } from "./useRemoveFromHistory";

  const toRemovalTarget = (entry: HistoryEntry) => ({
    id: entry.id,
    traktId: entry.type === "movie" ? entry.movie.id : entry.episode.id,
  });

  type RemoveFromHistoryActionProps = {
    entry: HistoryEntry;
    entries?: ReadonlyArray<HistoryEntry>;
    style: "normal" | "action" | "dropdown-item";
    title: string;
    size?: "normal" | "small";
    tone?: "default" | "danger";
  };

  const {
    style = "action",
    size = "normal",
    tone = "default",
    title,
    entry,
    entries,
  }: RemoveFromHistoryActionProps = $props();

  const { isRemoving, removeFromHistory } = $derived(
    useRemoveFromHistory({
      ...entry,
      targets: entries?.map(toRemovalTarget),
    }),
  );

  const { confirm } = useConfirm();
  const confirmRemoveFromHistory = $derived(
    confirm({
      type: ConfirmationType.RemoveFromHistory,
      title,
      onConfirm: removeFromHistory,
    }),
  );
</script>

<RemoveFromHistoryButton
  {style}
  {title}
  {size}
  {tone}
  isRemoving={$isRemoving}
  onRemove={confirmRemoveFromHistory}
/>
