<script lang="ts">
  import SegmentedSelect from "$lib/components/select/SegmentedSelect.svelte";
  import type { SegmentedSelectOption } from "$lib/components/select/models/SegmentedSelectOption.ts";
  import ToggleIcon from "$lib/components/toggles/ToggleIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { searchModeOptions } from "./searchModeOptions.ts";
  import SearchInput from "./SearchInput.svelte";
  import { useSearchMode } from "./useSearchMode";

  type SearchModePanelProps = {
    withSearchInput?: boolean;
  };

  const { withSearchInput = true }: SearchModePanelProps = $props();

  const { mode, setMode } = useSearchMode();

  const options = $derived(searchModeOptions());
</script>

<div
  class="trakt-search-mode-panel"
  class:has-search-input={withSearchInput}
  role={withSearchInput ? "search" : undefined}
>
  <SegmentedSelect
    variant="selected-label"
    expandable
    expanded
    {options}
    value={$mode}
    ariaLabel={m.page_title_search()}
    icon={modeIcon}
    extension={withSearchInput ? searchExtension : undefined}
    onChange={setMode}
  />
</div>

{#snippet modeIcon(option: SegmentedSelectOption)}
  <ToggleIcon {option} />
{/snippet}

{#snippet searchExtension()}
  <SearchInput variant="embedded" />
{/snippet}

<style lang="scss">
  .trakt-search-mode-panel {
    display: flex;

    :global(.trakt-segmented-select) {
      backdrop-filter: none;
    }

    &.has-search-input {
      --segmented-select-background: transparent;
      --segmented-select-shadow: none;
      --segmented-select-extension-inset: var(--ni-12);
      --segmented-select-extension-height: calc(
        var(--segmented-select-segment-height) +
          2 * var(--segmented-select-extension-inset) +
          var(--border-thickness-xxs)
      );
      --segmented-select-extension-indicator-inset: 0px;
      --segmented-select-extension-indicator-offset: 0px;
      --segmented-select-extension-indicator-radius: var(--ni-2);

      width: 100%;
      margin-block: var(--ni-neg-12);

      :global(.trakt-segmented-select) {
        width: 100%;
      }
    }
  }
</style>
