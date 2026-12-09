<script lang="ts">
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag";
  import { useDiscover } from "$lib/features/filters/useDiscover";
  import * as m from "$lib/features/i18n/messages.ts";
  import SeasonalDiscoverDelight from "$lib/features/theme/components/SeasonalDiscoverDelight.svelte";
  import SeasonalToggle from "$lib/features/theme/components/SeasonalToggle.svelte";
  import RenderForFeature from "$lib/guards/RenderForFeature.svelte";
  import TraktPage from "$lib/sections/layout/TraktPage.svelte";
  import TraktPageCoverSetter from "$lib/sections/layout/TraktPageCoverSetter.svelte";
  import AnticipatedList from "$lib/sections/lists/anticipated/AnticipatedList.svelte";
  import BrowseByGenreList from "$lib/sections/lists/genres/BrowseByGenreList.svelte";
  import PopularList from "$lib/sections/lists/popular/PopularList.svelte";
  import ReleasesList from "$lib/sections/lists/ReleasesList.svelte";
  import TrendingList from "$lib/sections/lists/trending/TrendingList.svelte";
  import NavbarStateSetter from "$lib/sections/navbar/NavbarStateSetter.svelte";
  import { DEFAULT_SHARE_SHOW_COVER } from "$lib/utils/assets";

  const { mode: type, seasonalFilterTheme } = useDiscover();
  const theme = $derived($seasonalFilterTheme);

  const overview = $derived.by(() => {
    switch ($type) {
      case "show":
        return m.page_description_shows();
      case "movie":
        return m.page_description_movies();
      default:
        return m.page_description_media();
    }
  });

  const title = $derived.by(() => {
    switch ($type) {
      case "show":
        return m.page_title_shows();
      case "movie":
        return m.page_title_movies();
      default:
        return m.page_title_discover();
    }
  });
</script>

<TraktPage
  audience="all"
  image={DEFAULT_SHARE_SHOW_COVER}
  {title}
  info={{ overview }}
  filterScope="global"
  navbarEntry="mixtape"
>
  <TraktPageCoverSetter />
  <SeasonalDiscoverDelight />

  <NavbarStateSetter
    contentToggle="discover"
    hasFilters={!$seasonalFilterTheme}
  >
    {#snippet entryLeadingActions()}
      <SeasonalToggle />
    {/snippet}
  </NavbarStateSetter>

  <TrendingList
    title={m.list_title_trending()}
    drilldownLabel={$type === "show"
      ? m.button_label_view_all_trending_shows()
      : m.button_label_view_all_trending_movies()}
    type={$type}
    {theme}
  />

  <ReleasesList />

  <AnticipatedList
    drilldownLabel={$type === "show"
      ? m.button_label_view_all_anticipated_shows()
      : m.button_label_view_all_anticipated_movies()}
    title={m.list_title_most_anticipated()}
    type={$type}
    {theme}
    size="large"
  />
  <PopularList
    drilldownLabel={$type === "show"
      ? m.button_label_view_all_popular_shows()
      : m.button_label_view_all_popular_movies()}
    title={m.list_title_most_popular()}
    type={$type}
    {theme}
  />

  <RenderForFeature flag={FeatureFlag.BrowseByGenre} audience="director">
    {#snippet enabled()}
      <BrowseByGenreList />
    {/snippet}
  </RenderForFeature>
</TraktPage>
