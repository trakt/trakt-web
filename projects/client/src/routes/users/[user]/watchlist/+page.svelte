<script lang="ts">
  import { page } from "$app/state";
  import PopupMenu from "$lib/components/buttons/popup/PopupMenu.svelte";
  import { useIsMe } from "$lib/features/auth/stores/useIsMe.ts";
  import { useUser } from "$lib/features/auth/stores/useUser.ts";
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag.ts";
  import { useFeatureFlag } from "$lib/features/feature-flag/useFeatureFlag.ts";
  import { useDiscover } from "$lib/features/filters/useDiscover";
  import { useFilter } from "$lib/features/filters/useFilter.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import TraktPage from "$lib/sections/layout/TraktPage.svelte";
  import TraktPageCoverSetter from "$lib/sections/layout/TraktPageCoverSetter.svelte";
  import ListMeta from "$lib/sections/lists/components/ListMeta.svelte";
  import ListReorderDrawer from "$lib/sections/lists/user/ListReorderDrawer.svelte";
  import { useListSorting } from "$lib/sections/lists/user/_internal/useListSorting.ts";
  import ListReorderButton from "$lib/sections/lists/user/ListReorderButton.svelte";
  import ListSortActions from "$lib/sections/lists/user/ListSortActions.svelte";
  import { useWatchListItemCount } from "$lib/sections/lists/watchlist/useWatchListItemCount.ts";
  import WatchlistHoardBanner from "$lib/sections/lists/watchlist/WatchlistHoardBanner.svelte";
  import { useWatchlistRuntime } from "$lib/sections/lists/watchlist/useWatchlistRuntime.ts";
  import { FilterKey } from "$lib/features/filters/models/Filter.ts";
  import { toReleasedOnlyUrl } from "$lib/sections/lists/watchlist/_internal/toReleasedOnlyUrl.ts";
  import WatchlistPaginatedList from "$lib/sections/lists/watchlist/WatchlistPaginatedList.svelte";
  import ResponsiveNavbarStateSetter from "$lib/sections/navbar/ResponsiveNavbarStateSetter.svelte";
  import WatchWithButton from "$lib/sections/watch-with/WatchWithButton.svelte";
  import { ListTarget } from "$lib/sections/smart-lists/models/ListTarget";
  import { DEFAULT_SHARE_MOVIE_COVER } from "$lib/utils/assets";
  import { DEFAULT_DRILL_SIZE } from "$lib/utils/constants.ts";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";

  const { mode, current: currentDiscoverMode } = useDiscover();
  const { filterMap } = useFilter();

  const isMe = $derived(useIsMe(page.params.user ?? "").isMe);

  const { user } = useUser();

  const hasVipSorts = $derived($isMe && $user.isVip);

  const { current, options, lockedOptions, urlBuilder } = $derived(
    useListSorting({
      type: "watchlist",
      intent: "default",
      hasVipSorts,
    }),
  );

  const { itemCount } = $derived(
    useWatchListItemCount({
      intent: "default",
      type: $mode,
      filter: $filterMap,
      sortBy: $current.sorting.value,
      sortHow: $current.sortHow,
      limit: DEFAULT_DRILL_SIZE,
    }),
  );

  const isWholeWatchlist = $derived(
    $mode === "media" && Object.keys($filterMap ?? {}).length === 0,
  );

  const { itemCount: wholeItemCount } = $derived(
    useWatchListItemCount({
      intent: "default",
      type: "media",
      sortBy: $current.sorting.value,
      sortHow: $current.sortHow,
      limit: DEFAULT_DRILL_SIZE,
    }),
  );

  const showsHoardBanner = $derived(
    $mode === "media" &&
      Object.keys($filterMap ?? {}).every((key) => key === FilterKey.Status),
  );

  const { runtime, pace } = useWatchlistRuntime(fromRune(() => $isMe));

  const allUrl = $derived(urlBuilder({}));

  const shortestFirstUrl = $derived(
    toReleasedOnlyUrl(urlBuilder({ sortBy: "runtime", sortHow: "asc" })),
  );

  const cleanUpUrl = $derived(
    hasVipSorts
      ? urlBuilder({ sortBy: "cleanup", sortHow: "desc" })
      : undefined,
  );

  const forYouUrl = $derived(
    hasVipSorts ? urlBuilder({ sortBy: "for_you", sortHow: "desc" }) : undefined,
  );

  const isWatchWithEnabled = useFeatureFlag().isEnabled(FeatureFlag.WatchWith);

  const watchWithUrl = $derived(
    hasVipSorts && $isWatchWithEnabled ? UrlBuilder.watchWith() : undefined,
  );

  const hasWatchWithInHeader = $derived(
    $isMe && (!showsHoardBanner || $runtime === 0),
  );

  let showReorderList = $state(false);
</script>

{#snippet listMetaInfo()}
  <ListMeta
    itemCount={$itemCount}
    runtime={isWholeWatchlist ? $runtime : undefined}
    type={$mode}
    metaText={$currentDiscoverMode.text()}
    showOwner={false}
  />
{/snippet}

{#snippet listActions()}
  <PopupMenu
    label={m.button_label_popup_menu({ title: m.list_title_watchlist() })}
    mode="standalone"
    title={m.list_title_watchlist()}
  >
    {#snippet items()}
      <ListReorderButton
        title={m.list_title_watchlist()}
        onclick={() => (showReorderList = true)}
      />
    {/snippet}
  </PopupMenu>
{/snippet}

<TraktPage
  audience="authenticated"
  image={DEFAULT_SHARE_MOVIE_COVER}
  title={m.page_title_watchlist()}
>
  <TraktPageCoverSetter />

  <ResponsiveNavbarStateSetter contentToggle="discover"
    hasFilters
    smartListTarget={$isMe ? ListTarget.Watchlist : null}
    header={{
      title: m.list_title_watchlist(),
      metaInfo: listMetaInfo,
      actions: listActions,
    }}
  >
    {#snippet headerActions()}
      {#if hasWatchWithInHeader}
        <WatchWithButton />
      {/if}
      <ListSortActions
        {options}
        lockedOptions={$isMe ? lockedOptions : []}
        {urlBuilder}
        current={$current}
      />
    {/snippet}
  </ResponsiveNavbarStateSetter>

  {#if $isMe && showsHoardBanner && $runtime != null && $wholeItemCount != null}
    <WatchlistHoardBanner
      minutes={$runtime}
      itemCount={$wholeItemCount}
      pace={$pace}
      sortBy={$current.sorting.value}
      sortHow={$current.sortHow}
      {allUrl}
      {shortestFirstUrl}
      {cleanUpUrl}
      {forYouUrl}
      {watchWithUrl}
    />
  {/if}

  <WatchlistPaginatedList
    showRecommendedBy={$isMe}
    type={$mode}
    sortBy={$current.sorting.value}
    sortHow={$current.sortHow}
  />
</TraktPage>

{#if showReorderList}
  <ListReorderDrawer
    title={m.list_title_watchlist()}
    source={{ type: "watchlist" }}
    onClose={() => (showReorderList = false)}
  />
{/if}
