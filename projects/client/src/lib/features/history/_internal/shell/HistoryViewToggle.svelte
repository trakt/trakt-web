<script lang="ts">
  import BulletListIcon from "$lib/components/icons/BulletListIcon.svelte";
  import GridIcon from "$lib/components/icons/GridIcon.svelte";
  import SegmentedSelect from "$lib/components/select/SegmentedSelect.svelte";
  import type { SegmentedSelectOption } from "$lib/components/select/models/SegmentedSelectOption.ts";
  import * as m from "$lib/features/i18n/messages.ts";

  type HistoryView = "cards" | "list";

  const {
    isList,
    onChange,
  }: { isList: boolean; onChange: (isList: boolean) => void } = $props();

  const options = $derived<SegmentedSelectOption<HistoryView>[]>([
    { value: "cards", text: m.label_history_view_cards() },
    { value: "list", text: m.label_history_view_list() },
  ]);
</script>

<div class="trakt-history-view-toggle">
  <SegmentedSelect
    variant="compact"
    ariaLabel={m.label_history_view_switch()}
    value={isList ? "list" : "cards"}
    {options}
    onChange={(view) => onChange(view === "list")}
  >
    {#snippet icon(option: SegmentedSelectOption<HistoryView>)}
      {#if option.value === "list"}
        <BulletListIcon />
      {:else}
        <GridIcon />
      {/if}
    {/snippet}
  </SegmentedSelect>
</div>

<style>
  .trakt-history-view-toggle {
    --segmented-select-segment-height: var(--ni-28);
  }
</style>
