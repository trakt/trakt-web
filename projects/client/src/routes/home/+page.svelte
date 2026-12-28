<script lang="ts">
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag";
  import { useDiscover } from "$lib/features/filters/useDiscover";
  import * as m from "$lib/features/i18n/messages.ts";
  import RenderForFeature from "$lib/guards/RenderForFeature.svelte";
  import Banner from "$lib/sections/banner/Banner.svelte";
  import DashboardDrawer from "$lib/sections/dashboard/DashboardDrawer.svelte";
  import RecommendedPeopleList from "$lib/sections/follow-people/RecommendedPeopleList.svelte";
  import TraktPage from "$lib/sections/layout/TraktPage.svelte";
  import TraktPageCoverSetter from "$lib/sections/layout/TraktPageCoverSetter.svelte";
  import PersonalHistoryList from "$lib/sections/lists/history/PersonalHistoryList.svelte";
  import UpNextList from "$lib/sections/lists/progress/UpNextList.svelte";
  import RecommendedList from "$lib/sections/lists/recommended/RecommendedList.svelte";
  import UpcomingList from "$lib/sections/lists/UpcomingList.svelte";
  import WatchList from "$lib/sections/lists/watchlist/WatchList.svelte";
  import NavbarStateSetter from "$lib/sections/navbar/NavbarStateSetter.svelte";
  import MonthInReviewNavbarEntry from "$lib/sections/banner/month-in-review/MonthInReviewNavbarEntry.svelte";
  import YirNavbarEntry from "$lib/sections/banner/year-in-review/YirNavbarEntry.svelte";
  import StreakCallout from "$lib/sections/stats/StreakCallout.svelte";
  import TodayStoryViewerHost from "$lib/sections/today/TodayStoryViewerHost.svelte";
  import { DEFAULT_SHARE_COVER } from "$lib/utils/assets";

  // FIXME: move to PersonalHistoryList when Profile also supports discover mode
  const { mode } = useDiscover();

  const recommendedDrilldownLabel = $derived(
    $mode === "show"
      ? m.button_label_view_all_recommended_shows()
      : m.button_label_view_all_recommended_movies(),
  );
</script>

{#snippet monthInReviewEntry()}
  <YirNavbarEntry />
  <MonthInReviewNavbarEntry />
{/snippet}

<TraktPage
  audience="authenticated"
  image={DEFAULT_SHARE_COVER}
  title={m.page_title_home()}
  filterScope="global"
  navbarEntry="today"
>
  <TraktPageCoverSetter />

  <NavbarStateSetter
    contentToggle="discover"
    hasFilters
    leadingActions={monthInReviewEntry}
  />

  <Banner />
  <UpNextList />

  <WatchList
    drilldownLabel={m.button_label_view_all_start_watching_items()}
    type={$mode}
    intent="start"
  />

  <StreakCallout />
  <UpcomingList />
  <RecommendedList
    title={m.list_title_recommended()}
    drilldownLabel={recommendedDrilldownLabel}
    type={$mode}
  />
  <RenderForFeature flag={FeatureFlag.FollowCastCrew}>
    {#snippet enabled()}
      <RecommendedPeopleList
        scope="home-suggested-people"
        title={m.list_title_cast_crew_to_follow()}
        isPersonalOnly
      />
    {/snippet}
  </RenderForFeature>
  <PersonalHistoryList mode={$mode} />

  <DashboardDrawer />

  <TodayStoryViewerHost />
</TraktPage>
