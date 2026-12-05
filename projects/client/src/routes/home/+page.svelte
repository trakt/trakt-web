<script lang="ts">
  import OrderedSections from "$lib/features/edit-mode/OrderedSections.svelte";
  import { useDiscover } from "$lib/features/filters/useDiscover";
  import * as m from "$lib/features/i18n/messages.ts";
  import Banner from "$lib/sections/banner/Banner.svelte";
  import DashboardDrawer from "$lib/sections/dashboard/DashboardDrawer.svelte";
  import TraktPage from "$lib/sections/layout/TraktPage.svelte";
  import TraktPageCoverSetter from "$lib/sections/layout/TraktPageCoverSetter.svelte";
  import PersonalHistoryList from "$lib/sections/lists/history/PersonalHistoryList.svelte";
  import UpNextList from "$lib/sections/lists/progress/UpNextList.svelte";
  import RecommendedList from "$lib/sections/lists/recommended/RecommendedList.svelte";
  import UpcomingList from "$lib/sections/lists/UpcomingList.svelte";
  import WatchList from "$lib/sections/lists/watchlist/WatchList.svelte";
  import NavbarStateSetter from "$lib/sections/navbar/NavbarStateSetter.svelte";
  import MonthInReviewNavbarEntry from "$lib/sections/banner/month-in-review/MonthInReviewNavbarEntry.svelte";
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
  <MonthInReviewNavbarEntry />
{/snippet}

{#snippet upNext()}
  <UpNextList />
{/snippet}

{#snippet startWatching()}
  <WatchList
    drilldownLabel={m.button_label_view_all_start_watching_items()}
    type={$mode}
    intent="start"
  />
{/snippet}

{#snippet streak()}
  <StreakCallout />
{/snippet}

{#snippet upcoming()}
  <UpcomingList />
{/snippet}

{#snippet recommended()}
  <RecommendedList
    title={m.list_title_recommended()}
    drilldownLabel={recommendedDrilldownLabel}
    type={$mode}
  />
{/snippet}

{#snippet history()}
  <PersonalHistoryList mode={$mode} />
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

  <OrderedSections
    page="dashboard"
    sections={{
      "up-next": upNext,
      "start-watching": startWatching,
      streak,
      upcoming,
      recommended,
      history,
    }}
  />

  <DashboardDrawer />

  <TodayStoryViewerHost />
</TraktPage>
