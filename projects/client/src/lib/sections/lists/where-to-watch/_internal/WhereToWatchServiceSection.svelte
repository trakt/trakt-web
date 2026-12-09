<script lang="ts">
  import DropdownCaretIcon from "$lib/components/dropdown/DropdownCaretIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { slide } from "svelte/transition";
  import { getMediaCost } from "./getMediaCost";
  import type { WhereToWatchServiceSectionProps } from "./models/WhereToWatchServiceSectionProps";
  import { toCountryFlag } from "./toCountryFlag";
  import { toViaLabel } from "./toViaLabel";
  import WhereToWatchCountryTile from "./WhereToWatchCountryTile.svelte";
  import WhereToWatchRow from "./WhereToWatchRow.svelte";

  const PREVIEW_FLAG_LIMIT = 5;

  const { source, name, via, countries, costType, initiallyExpanded = false }:
    WhereToWatchServiceSectionProps = $props();

  // svelte-ignore state_referenced_locally
  let isExpanded = $state(initiallyExpanded);

  const single = $derived(countries.length === 1 ? countries.at(0) : undefined);
  const singleCost = $derived(
    single ? getMediaCost(single.service, costType) : "",
  );
  const previewCountries = $derived(countries.slice(0, PREVIEW_FLAG_LIMIT));
  const hiddenCount = $derived(countries.length - previewCountries.length);

  function toggle() {
    isExpanded = !isExpanded;
  }
</script>

{#snippet meta()}
  {#if single}
    <span class="meta-flag">{toCountryFlag(single.country)}</span>
    <span class="meta-country ellipsis">{single.countryName}</span>
    {#if singleCost}
      <span class="meta-dot">·</span>
      <span>{singleCost}</span>
    {/if}
  {:else}
    <span class="meta-flags">
      {#each previewCountries as entry (entry.key)}
        <span class="meta-flag">{toCountryFlag(entry.country)}</span>
      {/each}
      {#if hiddenCount > 0}
        <span class="meta-more">+{hiddenCount}</span>
      {/if}
    </span>
  {/if}
  {#if via}
    <span class="meta-dot">·</span>
    <span>{toViaLabel(via)}</span>
  {/if}
{/snippet}

{#snippet trail()}
  <DropdownCaretIcon open={isExpanded} />
{/snippet}

<div class="trakt-where-to-watch-service-section">
  <WhereToWatchRow
    {source}
    {name}
    expanded={isExpanded}
    label={m.button_label_toggle_streaming_countries({ service: name })}
    onclick={toggle}
    {meta}
    {trail}
  />

  {#if isExpanded}
    <div class="service-countries" transition:slide={{ duration: 150 }}>
      {#each countries as entry (entry.key)}
        <WhereToWatchCountryTile
          service={entry.service}
          country={entry.country}
          countryName={entry.countryName}
          type={costType}
        />
      {/each}
    </div>
  {/if}
</div>

<style lang="scss">
  .trakt-where-to-watch-service-section {
    display: flex;
    flex-direction: column;
  }

  .service-countries {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--gap-micro);

    padding-inline-start: calc(var(--ni-56) + var(--ni-14));
    margin-inline: calc(-1 * var(--ni-4) * 2);
    padding-block-end: var(--ni-8);
  }

  .meta-flags {
    display: inline-flex;
    align-items: center;
    gap: var(--ni-4);
  }

  .meta-flag {
    font-size: var(--ni-14);
    line-height: var(--ni-18);
  }

  .meta-country {
    min-width: 0;
  }

  .meta-more {
    margin-inline-start: var(--ni-2);
    font-size: var(--ni-12);
    font-weight: 600;
  }

  .meta-dot {
    flex: none;
  }
</style>
