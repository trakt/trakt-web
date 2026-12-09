<script lang="ts">
  import ActionButton from "$lib/components/buttons/ActionButton.svelte";
  import Drawer from "$lib/components/drawer/Drawer.svelte";
  import DrawerSearchInput from "$lib/components/drawer/DrawerSearchInput.svelte";
  import GlobeIcon from "$lib/components/icons/GlobeIcon.svelte";
  import LoadingIndicator from "$lib/components/icons/LoadingIndicator.svelte";
  import SearchIcon from "$lib/components/icons/SearchIcon.svelte";
  import { useStreamingServiceNames } from "$lib/components/media/streaming-service/useStreamingServiceNames";
  import SingleSelect from "$lib/components/select/SingleSelect.svelte";
  import type { SelectOption } from "$lib/components/select/models/SelectOption";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent";
  import { useTrack } from "$lib/features/analytics/useTrack";
  import { getLanguageAndRegion } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import { usePlexLibrary } from "$lib/features/plex/usePlexLibrary";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import type { YouTubeSpecial } from "$lib/requests/models/YouTubeSpecial.ts";
  import type { MetaInfoProps } from "$lib/sections/summary/components/media/useMediaMetaInfo";
  import { useStreamingPreferences } from "$lib/stores/useStreamingPreferences";
  import { toCountryName } from "$lib/utils/formatting/intl/toCountryName.ts";
  import { filterGroupedServices } from "./_internal/filterGroupedServices";
  import { getCostType } from "./_internal/getCostType";
  import { getGroupedServices } from "./_internal/getGroupedServices";
  import { mapToYouTubeSpecialOption } from "./_internal/mapToYouTubeSpecialOption.ts";
  import type { CountryOption } from "./_internal/models/CountryOption";
  import { StreamingGroup } from "./_internal/models/StreamingGroup";
  import { toCountryFlag } from "./_internal/toCountryFlag";
  import { toCountryOptions } from "./_internal/toCountryOptions";
  import { toCountryView } from "./_internal/toCountryView";
  import { useAllStreamOn } from "./_internal/useAllStreamOn";
  import { useStreamingServiceChannels } from "./_internal/useStreamingServiceChannels";
  import { useWhereToWatchAllCountries } from "./_internal/useWhereToWatchAllCountries";
  import WhereToWatchCategory from "./_internal/WhereToWatchCategory.svelte";
  import WhereToWatchCountryGroups from "./_internal/WhereToWatchCountryGroups.svelte";
  import WhereToWatchServiceSection from "./_internal/WhereToWatchServiceSection.svelte";
  import WhereToWatchSpecialRow from "./_internal/WhereToWatchSpecialRow.svelte";

  const ALL_COUNTRIES = "all";

  const {
    onClose,
    elevated = false,
    youtubeSpecial,
    ...target
  }: MetaInfoProps & {
    onClose: () => void;
    elevated?: boolean;
    youtubeSpecial?: YouTubeSpecial | Nil;
  } = $props();

  const { list, isLoading } = $derived(useAllStreamOn(target));
  const { plexServices } = $derived(usePlexLibrary(target));
  const youtubeTile = $derived(mapToYouTubeSpecialOption(youtubeSpecial));

  const { country: accountCountry, favorites } = useStreamingPreferences();
  const serviceNames = useStreamingServiceNames();
  const serviceChannels = useStreamingServiceChannels();
  const { isAllCountries, setAllCountries } = useWhereToWatchAllCountries();
  const { track } = useTrack(AnalyticsEvent.WhereToWatchCountry);
  const { language } = getLanguageAndRegion();

  let pickedCountry = $state<string | null>(null);
  let isSearchOpen = $state(false);
  let isElsewhereExpanded = $state(false);
  let searchTerm = $state("");

  const normalizedSearchTerm = $derived(searchTerm.trim().toLocaleLowerCase());
  const isSearching = $derived(
    isSearchOpen && normalizedSearchTerm.length > 0,
  );

  const viewCountry = $derived(pickedCountry ?? $accountCountry);
  const selection = $derived($isAllCountries ? ALL_COUNTRIES : viewCountry);

  const view = $derived(
    toCountryView({
      services: $list,
      country: viewCountry,
      countryName: toCountryName(viewCountry, language),
      favoriteIds: $favorites,
      names: $serviceNames,
      channels: $serviceChannels,
      showAllElsewhere: $isAllCountries || isElsewhereExpanded,
    }),
  );

  const countryOptions = $derived(
    toCountryOptions({
      services: $list,
      country: $accountCountry,
      countryName: toCountryName($accountCountry, language),
    }),
  );

  const countryCounts = $derived(
    new Map<string, number>([
      [ALL_COUNTRIES, countryOptions.total],
      ...[countryOptions.home, ...countryOptions.others].map(
        (option) => [option.country, option.count] as const,
      ),
    ]),
  );

  const selectOptions = $derived<SelectOption[]>([
    {
      value: ALL_COUNTRIES,
      label: m.option_text_where_to_watch_all_countries(),
      icon: optionIcon,
      tag: optionCount,
    },
    ...[countryOptions.home, ...countryOptions.others].map(
      (option: CountryOption) => ({
        value: option.country,
        label: option.countryName,
        icon: optionIcon,
        tag: optionCount,
      }),
    ),
  ]);

  const groupedList = $derived(
    getGroupedServices({
      services: $list,
      userCountry: viewCountry,
      favoriteSources: $favorites,
    }),
  );

  const searchResults = $derived(
    isSearching
      ? filterGroupedServices({
        grouped: groupedList,
        term: normalizedSearchTerm,
        names: $serviceNames,
      })
      : groupedList,
  );

  const groupLabels: Record<StreamingGroup, string> = {
    [StreamingGroup.Favorite]: m.list_title_streaming_favorite(),
    [StreamingGroup.Subscription]: m.list_title_streaming_subscription(),
    [StreamingGroup.Free]: m.list_title_streaming_free(),
    [StreamingGroup.Purchase]: m.list_title_streaming_purchase(),
    [StreamingGroup.Rent]: m.list_title_streaming_rent(),
  };

  const hasSearchResults = $derived(
    Object.values(searchResults).some((rows) => rows.length > 0),
  );

  const hasViewRows = $derived(
    view.favorites.length +
        view.subscription.length +
        view.free.length +
        view.rentOrBuy.length +
        view.elsewhere.length +
        view.stores.length > 0,
  );

  const hasSpecialRows = $derived(
    Boolean(youtubeTile) || $plexServices.length > 0,
  );

  const hasAnyResults = $derived(
    isSearching ? hasSearchResults : hasViewRows || hasSpecialRows,
  );

  function selectCountry(value: string) {
    isElsewhereExpanded = false;

    if (value === ALL_COUNTRIES) {
      setAllCountries(true);
      track({ action: "all-countries" });
      return;
    }

    setAllCountries(false);
    pickedCountry = value === $accountCountry ? null : value;
    track({ action: "country" });
  }

  function showAllElsewhere() {
    isElsewhereExpanded = true;
    track({ action: "show-all" });
  }

  function toggleSearch() {
    isSearchOpen = !isSearchOpen;
    searchTerm = "";
  }
</script>

{#snippet optionIcon(option: SelectOption)}
  {#if option.value === ALL_COUNTRIES}
    <span class="country-glyph"><GlobeIcon /></span>
  {:else}
    <span class="country-flag">{toCountryFlag(option.value)}</span>
  {/if}
{/snippet}

{#snippet optionCount(option: SelectOption)}
  <span class="tag secondary country-count">
    {countryCounts.get(option.value) ?? 0}
  </span>
{/snippet}

{#snippet pillIcon()}
  {#if selection === ALL_COUNTRIES}
    <GlobeIcon />
  {:else}
    <span class="select-pill-flag">{toCountryFlag(selection)}</span>
  {/if}
{/snippet}

<Drawer
  {onClose}
  {elevated}
  title={m.list_title_where_to_watch()}
  size="tall"
>
  <div class="where-to-watch-controls">
    <SingleSelect
      options={selectOptions}
      value={selection}
      placeholder={m.button_label_where_to_watch_country()}
      variant="pill"
      align="start"
      autoWidth
      icon={pillIcon}
      onChange={selectCountry}
    />

    <ActionButton
      label={m.input_label_search_streaming_services()}
      style="ghost"
      size="small"
      onclick={toggleSearch}
      --color-foreground-default="var(--color-text-secondary)"
    >
      <SearchIcon />
    </ActionButton>
  </div>

  {#if isSearchOpen}
    <DrawerSearchInput
      bind:value={searchTerm}
      variant="glass"
      label={m.input_label_search_streaming_services()}
      placeholder={m.input_placeholder_search_streaming_services()}
      --drawer-search-input-margin-block="0 var(--gap-s)"
    />
  {/if}

  <div class="where-to-watch-categories">
    {#if !isSearching}
      {#if youtubeTile}
        <WhereToWatchCategory>
          <WhereToWatchSpecialRow
            service={youtubeTile}
            country={viewCountry}
          />
        </WhereToWatchCategory>
      {/if}

      <RenderFor audience="authenticated" device={["mobile"]}>
        {#if $plexServices.length > 0}
          <WhereToWatchCategory>
            {#each $plexServices as service (service.key)}
              <WhereToWatchSpecialRow {service} country={viewCountry} />
            {/each}
          </WhereToWatchCategory>
        {/if}
      </RenderFor>

      {#if !$isLoading && !view.isStreamingHere && hasViewRows}
        <p class="where-to-watch-status">
          {m.text_where_to_watch_not_streaming_in({
            country: view.countryName,
          })}
        </p>
      {/if}

      <WhereToWatchCountryGroups {view} onShowAll={showAllElsewhere} />
    {:else}
      {#each Object.entries(searchResults) as [group, rows] (group)}
        {#if rows.length > 0}
          {@const streamingGroup = group as StreamingGroup}
          <WhereToWatchCategory title={groupLabels[streamingGroup]}>
            {#each rows as row (row.key)}
              <WhereToWatchServiceSection
                source={row.source}
                name={$serviceNames.get(row.source) ?? row.source}
                via={null}
                countries={row.countries}
                costType={getCostType(streamingGroup)}
                initiallyExpanded
              />
            {/each}
          </WhereToWatchCategory>
        {/if}
      {/each}
    {/if}
  </div>

  {#if $isLoading}
    <LoadingIndicator size="large" />
  {/if}

  {#if !$isLoading && !hasAnyResults}
    <p class="secondary">
      {isSearching
        ? m.list_placeholder_no_filter_results()
        : m.button_text_no_services()}
    </p>
  {/if}
</Drawer>

<style lang="scss">
  .where-to-watch-controls {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--gap-s);

    /* The pill's height, so the taller search button centres on the pill
       instead of pushing it below where every other drawer's pill sits. */
    block-size: calc(var(--ni-24) + var(--ni-2));

    margin-block-end: var(--gap-m);
  }

  .where-to-watch-categories {
    display: flex;
    flex-direction: column;
  }

  .where-to-watch-status {
    margin: 0 0 var(--gap-m);

    font-size: var(--ni-14);
    line-height: var(--ni-20);
    color: var(--color-text-secondary);
  }

  .country-flag {
    font-size: var(--ni-16);
    line-height: var(--ni-16);
  }

  .country-glyph {
    display: inline-flex;

    :global(svg) {
      width: var(--ni-16);
      height: var(--ni-16);
    }
  }

  .country-count {
    font-variant-numeric: tabular-nums;
  }
</style>
