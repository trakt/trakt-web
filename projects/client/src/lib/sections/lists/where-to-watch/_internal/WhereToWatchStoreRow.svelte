<script lang="ts">
  import type { CountryViewStoreRow } from "./models/CountryViewStoreRow";
  import { toCountryFlag } from "./toCountryFlag";
  import { toStorePrice } from "./toStorePrice";
  import WhereToWatchRow from "./WhereToWatchRow.svelte";

  type WhereToWatchStoreRowProps = {
    row: CountryViewStoreRow;
    showCountry?: boolean;
  };

  const { row, showCountry = false }: WhereToWatchStoreRowProps = $props();

  const currency = $derived(row.currency);
</script>

{#snippet meta()}
  <span>{toCountryFlag(row.country)}</span>
  <span class="ellipsis">{row.countryName}</span>
{/snippet}

{#snippet end()}
  <span class="store-prices">
    <span class="store-rent">
      {toStorePrice({ price: row.rent, currency })}
    </span>
    <span class="store-buy">
      {toStorePrice({ price: row.buy, currency })}
    </span>
  </span>
{/snippet}

<WhereToWatchRow
  source={row.source}
  name={row.name}
  country={row.country}
  is4k={row.is4k && !showCountry}
  service={row.service}
  linkIcon={false}
  meta={showCountry ? meta : undefined}
  {end}
/>

<style lang="scss">
  .store-prices {
    flex: none;
    display: flex;
    gap: var(--gap-s);

    span {
      min-width: var(--ni-52);
      text-align: end;
      white-space: nowrap;
      font-size: var(--ni-14);
      font-variant-numeric: tabular-nums;
      color: var(--color-text-primary);
      font-weight: 600;
    }

    .store-rent {
      font-weight: 500;
      color: var(--color-text-secondary);
    }
  }
</style>
