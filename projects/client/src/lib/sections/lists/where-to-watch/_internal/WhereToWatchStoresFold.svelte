<script lang="ts">
  import DropdownCaretIcon from "$lib/components/dropdown/DropdownCaretIcon.svelte";
  import BagIcon from "$lib/components/icons/BagIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { slide } from "svelte/transition";
  import type { CountryViewStoreRow } from "./models/CountryViewStoreRow";
  import WhereToWatchRow from "./WhereToWatchRow.svelte";
  import WhereToWatchStoreRow from "./WhereToWatchStoreRow.svelte";

  const PREVIEW_NAME_LIMIT = 3;

  const { stores }: { stores: ReadonlyArray<CountryViewStoreRow> } = $props();

  let isExpanded = $state(false);

  const title = m.text_where_to_watch_stores_elsewhere();
  const summary = $derived(
    m.text_where_to_watch_stores_summary({
      count: stores.length,
      names: stores
        .slice(0, PREVIEW_NAME_LIMIT)
        .map(({ name }) => name)
        .join(", "),
    }),
  );

  function toggle() {
    isExpanded = !isExpanded;
  }
</script>

{#snippet leading()}
  <span class="stores-glyph"><BagIcon /></span>
{/snippet}

{#snippet meta()}
  <span class="ellipsis">{summary}</span>
{/snippet}

{#snippet trail()}
  <DropdownCaretIcon open={isExpanded} />
{/snippet}

<div class="trakt-where-to-watch-stores-fold">
  <WhereToWatchRow
    source="stores"
    name={title}
    expanded={isExpanded}
    label={title}
    onclick={toggle}
    {leading}
    {meta}
    {trail}
  />

  {#if isExpanded}
    <div class="stores-list" transition:slide={{ duration: 150 }}>
      {#each stores as row (row.key)}
        <WhereToWatchStoreRow {row} showCountry />
      {/each}
    </div>
  {/if}
</div>

<style lang="scss">
  .stores-glyph {
    display: inline-flex;
    color: var(--color-text-secondary);

    :global(svg) {
      width: var(--ni-22);
      height: var(--ni-22);
    }
  }
</style>
