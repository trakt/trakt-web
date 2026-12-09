<script lang="ts">
  import DropdownCaretIcon from "$lib/components/dropdown/DropdownCaretIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { CountryView } from "./models/CountryView";
  import type { CountryViewServiceRow } from "./models/CountryViewServiceRow";
  import { toCountryFlag } from "./toCountryFlag";
  import { toViaLabel } from "./toViaLabel";
  import WhereToWatchCategory from "./WhereToWatchCategory.svelte";
  import WhereToWatchRow from "./WhereToWatchRow.svelte";
  import WhereToWatchServiceSection from "./WhereToWatchServiceSection.svelte";
  import WhereToWatchStorePriceHeader from "./WhereToWatchStorePriceHeader.svelte";
  import WhereToWatchStoreRow from "./WhereToWatchStoreRow.svelte";
  import WhereToWatchStoresFold from "./WhereToWatchStoresFold.svelte";

  type WhereToWatchCountryGroupsProps = {
    view: CountryView;
    onShowAll: () => void;
  };

  const { view, onShowAll }: WhereToWatchCountryGroupsProps = $props();

  const hasElsewhere = $derived(
    view.elsewhere.length > 0 || view.stores.length > 0,
  );
  const elsewhereTitle = $derived(
    view.isStreamingHere
      ? m.list_title_streaming_elsewhere()
      : m.list_title_streaming_elsewhere_empty(),
  );
</script>

{#snippet serviceRow(row: CountryViewServiceRow)}
  {@const isAbroad = row.country !== view.country}
  {#snippet meta()}
    {#if isAbroad}
      <span>{toCountryFlag(row.country)}</span>
      <span class="ellipsis">{row.countryName}</span>
    {:else if row.via}
      <span>{toViaLabel(row.via)}</span>
    {/if}
  {/snippet}

  <WhereToWatchRow
    source={row.source}
    name={row.name}
    country={row.country}
    is4k={row.is4k}
    service={row.service}
    meta={isAbroad || row.via ? meta : undefined}
  />
{/snippet}

{#snippet serviceGroup(title: string, rows: ReadonlyArray<CountryViewServiceRow>)}
  {#if rows.length > 0}
    <WhereToWatchCategory {title}>
      {#each rows as row (row.key)}
        {@render serviceRow(row)}
      {/each}
    </WhereToWatchCategory>
  {/if}
{/snippet}

{@render serviceGroup(m.list_title_streaming_favorite(), view.favorites)}
{@render serviceGroup(m.list_title_streaming_subscription(), view.subscription)}
{@render serviceGroup(m.list_title_streaming_free(), view.free)}

{#if view.rentOrBuy.length > 0}
  <WhereToWatchCategory title={m.list_title_streaming_rent_or_buy()}>
    {#snippet end()}
      <WhereToWatchStorePriceHeader />
    {/snippet}

    {#each view.rentOrBuy as row (row.key)}
      <WhereToWatchStoreRow {row} />
    {/each}
  </WhereToWatchCategory>
{/if}

{#if hasElsewhere}
  <WhereToWatchCategory title={elsewhereTitle} count={view.elsewhereTotal}>
    {#each view.elsewhere as row (row.key)}
      <WhereToWatchServiceSection
        source={row.source}
        name={row.name}
        via={row.via}
        countries={row.countries}
        costType="any"
      />
    {/each}

    {#if view.hiddenElsewhere > 0}
      {#snippet showAllLeading()}
        <span></span>
      {/snippet}
      {#snippet showAllTrail()}
        <DropdownCaretIcon open={false} />
      {/snippet}

      <WhereToWatchRow
        source="show-all"
        name={m.text_where_to_watch_show_all({ count: view.elsewhereTotal })}
        quiet
        leading={showAllLeading}
        trail={showAllTrail}
        onclick={onShowAll}
      />
    {/if}

    {#if view.stores.length > 0}
      <WhereToWatchStoresFold stores={view.stores} />
    {/if}
  </WhereToWatchCategory>
{/if}
