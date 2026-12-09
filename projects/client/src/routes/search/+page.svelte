<script lang="ts">
  import * as m from "$lib/features/i18n/messages";

  import { page } from "$app/state";
  import GameSearchCard from "$lib/features/easter-egg/GameSearchCard.svelte";
  import { isGameKeyword } from "$lib/features/easter-egg/isGameKeyword";
  import type { SearchItem } from "$lib/features/search/models/SearchItem";
  import SearchInput from "$lib/features/search/SearchInput.svelte";
  import SearchModePanel from "$lib/features/search/SearchModePanel.svelte";
  import SearchPlaceHolder from "$lib/features/search/SearchPlaceHolder.svelte";
  import SearchResultsGrid from "$lib/features/search/SearchResultsGrid.svelte";
  import { useSearch } from "$lib/features/search/useSearch";
  import SkeletonList from "$lib/components/lists/SkeletonList.svelte";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import SearchReport from "$lib/sections/search/SearchReport.svelte";
  import TraktPage from "$lib/sections/layout/TraktPage.svelte";
  import TraktPageCoverSetter from "$lib/sections/layout/TraktPageCoverSetter.svelte";
  import NavbarStateSetter from "$lib/sections/navbar/NavbarStateSetter.svelte";
  import { DEFAULT_SHARE_COVER } from "$lib/utils/assets";
  import { isMobileAppleDevice } from "$lib/utils/devices/isMobileAppleDevice";

  const query = $derived(page.url.searchParams.get("q")?.trim());

  const {
    search,
    clear,
    results,
    mode,
    isSearching,
    postRecentSearch,
    coverSrc,
  } = useSearch();

  $effect(() => {
    if (!query) {
      clear();
      return;
    }

    search(query, $mode);
  });

  const hasGameCard = $derived(
    $results?.type === "media" && isGameKeyword(query),
  );

  const pageTitle = $derived(
    query ? m.page_title_search_results({ query }) : m.page_title_search(),
  );

  // FIXME: deal with ios onscreen keyboard and move to mobile navbar
  const isMobileApple = isMobileAppleDevice();

  const onResultClick = (item: SearchItem) => {
    if (!query) {
      return;
    }

    postRecentSearch(item, query);
  };
</script>

{#snippet noResults()}
  <p class="trakt-search-no-results">
    {m.spotlight_no_results({ query: query ?? "" })}
  </p>
{/snippet}

{#snippet gameCard()}
  <GameSearchCard />
{/snippet}

<TraktPage
  audience="authenticated"
  image={DEFAULT_SHARE_COVER}
  title={pageTitle}
>
  <NavbarStateSetter contentToggle="search" />

  <RenderFor audience="authenticated" device={["tablet-lg", "desktop"]}>
    <NavbarStateSetter mode="full" />
  </RenderFor>

  <RenderFor audience="authenticated" device={["tablet-sm", "mobile"]}>
    {#if isMobileApple}
      <NavbarStateSetter mode="full">
        {#snippet actions()}
          <SearchModePanel withSearchInput={false} />
        {/snippet}
      </NavbarStateSetter>

      <div role="search" class="trakt-search-container">
        <SearchInput />
      </div>
    {:else}
      <NavbarStateSetter mode="minimal">
        {#snippet contextualActions()}
          <SearchModePanel />
        {/snippet}
      </NavbarStateSetter>
    {/if}
  </RenderFor>

  <TraktPageCoverSetter src={$coverSrc} />

  <div class="trakt-search-results-container">
    {#if $isSearching && query}
      <SkeletonList
        id="search"
        variant={$mode === "lists" ? "landscape" : "portrait"}
      />
    {:else if $results}
      <SearchResultsGrid
        items={$results.items}
        type={$results.type}
        onclick={onResultClick}
        leadingItem={hasGameCard ? gameCard : undefined}
        empty={noResults}
      />
      {#if query && !$isSearching}
        <RenderFor audience="vip">
          <SearchReport {query} mode={$mode} results={$results} />
        </RenderFor>
      {/if}
    {:else if !query}
      <SearchPlaceHolder />
    {/if}
  </div>
</TraktPage>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-search-results-container {
    --results-clearance: calc(
      var(--segmented-select-extension-height) + var(--gap-m)
    );

    @include for-tablet-lg {
      padding-top: var(--results-clearance);
    }

    @include for-desktop {
      padding-top: var(--results-clearance);
    }

    @include for-tablet-sm-and-below {
      padding-top: var(--gap-s);
    }
  }

  .trakt-search-no-results {
    text-align: center;
    color: var(--color-text-secondary);
  }

  .trakt-search-container {
    display: flex;
    flex-direction: column;

    flex-wrap: wrap;
    justify-content: center;
    align-content: center;

    gap: var(--gap-s);
    padding: 0 var(--layout-distance-side);

    :global(.trakt-search-icon) {
      z-index: calc(var(--layer-overlay) - 1);
    }

    @include for-tablet-sm-and-below {
      padding-top: 0;
      padding-bottom: 0;
    }
  }
</style>
