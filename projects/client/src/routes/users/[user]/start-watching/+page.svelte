<script lang="ts">
  import { page } from "$app/state";
  import { useIsMe } from "$lib/features/auth/stores/useIsMe.ts";
  import { useUser } from "$lib/features/auth/stores/useUser.ts";
  import { useDiscover } from "$lib/features/filters/useDiscover";
  import * as m from "$lib/features/i18n/messages.ts";
  import TraktPage from "$lib/sections/layout/TraktPage.svelte";
  import TraktPageCoverSetter from "$lib/sections/layout/TraktPageCoverSetter.svelte";
  import { useListSorting } from "$lib/sections/lists/user/_internal/useListSorting.ts";
  import ListSortActions from "$lib/sections/lists/user/ListSortActions.svelte";
  import WatchlistPaginatedList from "$lib/sections/lists/watchlist/WatchlistPaginatedList.svelte";
  import ResponsiveNavbarStateSetter from "$lib/sections/navbar/ResponsiveNavbarStateSetter.svelte";
  import { DEFAULT_SHARE_COVER } from "$lib/utils/assets";

  const { mode, current: currentDiscoverMode } = useDiscover();
  const { user } = useUser();

  const isMe = $derived(useIsMe(page.params.user ?? "").isMe);

  const { current, options, lockedOptions, urlBuilder } = $derived(
    useListSorting({
      type: "watchlist",
      intent: "start",
      hasVipSorts: $user?.isVip,
    }),
  );
</script>

<TraktPage
  audience="authenticated"
  image={DEFAULT_SHARE_COVER}
  title={m.page_title_start_watching()}
>
  <TraktPageCoverSetter />

  <ResponsiveNavbarStateSetter contentToggle="discover"
    hasFilters
    header={{
      title: m.list_title_start_watching(),
      metaInfo: $currentDiscoverMode.text(),
    }}
  >
    {#snippet headerActions()}
      <ListSortActions
        {options}
        {lockedOptions}
        {urlBuilder}
        current={$current}
      />
    {/snippet}
  </ResponsiveNavbarStateSetter>

  <WatchlistPaginatedList
    showRecommendedBy={$isMe}
    intent="start"
    sortBy={$current.sorting.value}
    sortHow={$current.sortHow}
    type={$mode}
  />
</TraktPage>
