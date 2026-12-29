<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import Redirect from "$lib/components/router/Redirect.svelte";
  import SegmentedSelect from "$lib/components/select/SegmentedSelect.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import UserAvatar from "$lib/sections/lists/components/UserAvatar.svelte";
  import { useShareFriends } from "$lib/features/social-hub/useShareFriends";
  import { useShareTitles } from "$lib/features/social-hub/useShareTitles";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import { toDisplayableName } from "$lib/utils/profile/toDisplayableName";
  import { toUserSlug } from "$lib/utils/profile/toUserSlug";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import { parseWatchWithParams } from "../watch-with/parseWatchWithParams.ts";
  import { useWatchWith } from "../watch-with/useWatchWith.ts";
  import WatchWithDetail from "../watch-with/WatchWithDetail.svelte";
  import WatchWithNavbar from "../watch-with/WatchWithNavbar.svelte";
  import WatchWithPicker from "../watch-with/WatchWithPicker.svelte";
  import WatchWithThreadButton from "../watch-with/WatchWithThreadButton.svelte";
  import ResponsiveNavbarStateSetter from "../navbar/ResponsiveNavbarStateSetter.svelte";
  import FriendList from "./_internal/FriendList.svelte";
  import FriendThread from "./_internal/FriendThread.svelte";
  import FriendThreadSkeleton from "./_internal/FriendThreadSkeleton.svelte";
  import NewForYou from "./_internal/NewForYou.svelte";
  import SendStarter from "./_internal/SendStarter.svelte";
  import SocialEmpty from "./_internal/SocialEmpty.svelte";
  import SocialLoadError from "./_internal/SocialLoadError.svelte";
  import TitlesPanel from "./_internal/TitlesPanel.svelte";

  type SocialView = "friends" | "titles" | "watch-with";

  const VIEW_PARAM = "view";

  const { slug }: { slug?: string } = $props();

  const { friends, isLoading, isError, retry } = useShareFriends();
  const { titles } = useShareTitles();
  const { isActive: hasWatchWith } = useWatchWith();
  const isSplit = useMedia(WellKnownMediaQuery.desktop);

  const hasShares = $derived($friends.some(({ lastSharedAt }) => lastSharedAt));
  const isReady = $derived(!$isLoading && !$isError);
  const isEmpty = $derived(isReady && $friends.length === 0 && slug == null);
  const isFirstVisit = $derived(isReady && !hasShares && slug == null);
  const fresh = $derived($titles.filter(({ unreadCount }) => unreadCount > 0));

  const selected = $derived(
    slug == null
      ? undefined
      : $friends.find(({ user }) => toUserSlug(user) === slug),
  );
  const detailFriend = $derived(
    selected ?? (slug == null && $isSplit ? $friends.at(0) : undefined),
  );
  const isUnknownFriend = $derived(slug != null && isReady && selected == null);

  const view = $derived.by((): SocialView => {
    const param = page.url.searchParams.get(VIEW_PARAM);

    if (param === "watch-with" && $hasWatchWith) return param;
    return param === "titles" ? param : "friends";
  });
  const watching = $derived(
    view === "watch-with"
      ? parseWatchWithParams(page.url.searchParams).watching
      : [],
  );

  const hasDetail = $derived(slug != null || watching.length > 0);
  const showList = $derived($isSplit || !hasDetail);
  const hasSidePane = $derived(
    view === "watch-with" || (view === "friends" && !$isError),
  );
  const showDetail = $derived($isSplit ? hasSidePane : hasDetail);

  const header = $derived({
    title:
      selected && !$isSplit
        ? toDisplayableName(selected.user)
        : m.page_title_social_hub(),
    back:
      slug != null && !$isSplit
        ? {
            href: UrlBuilder.social.home(),
            label: m.button_label_social_hub(),
          }
        : undefined,
  });

  const viewOptions = $derived([
    { value: "friends" as const, text: m.tab_text_social_friends() },
    { value: "titles" as const, text: m.tab_text_social_titles() },
    ...($hasWatchWith
      ? [{ value: "watch-with" as const, text: m.tab_text_social_watch_with() }]
      : []),
  ]);

  const { track } = useTrack(AnalyticsEvent.SocialView);

  const { track: trackWatchWith } = useTrack(AnalyticsEvent.WatchWithOpen);

  const toViewUrl = (value: SocialView) => {
    if (value === "watch-with") {
      return UrlBuilder.social.watchWith({
        with: detailFriend ? [toUserSlug(detailFriend.user)] : undefined,
      });
    }

    const watched = $friends.find(
      ({ user }) => toUserSlug(user) === watching.at(0),
    );

    if (value === "friends" && $isSplit && watched) {
      return UrlBuilder.social.friend(toUserSlug(watched.user));
    }

    const url = new URL(UrlBuilder.social.home(), page.url);
    if (value === "titles") url.searchParams.set(VIEW_PARAM, value);

    return url;
  };

  const changeView = (value: SocialView) => {
    if (value === view) return;

    track({ view: value });
    if (value === "watch-with") trackWatchWith({ source: "social" });

    goto(toViewUrl(value), {
      replaceState: true,
      keepFocus: true,
      noScroll: true,
    });
  };
</script>

{#if view === "watch-with"}
  <WatchWithNavbar />
{:else}
  <ResponsiveNavbarStateSetter
    {header}
    showFilters={false}
    headerActions={threadActions}
  />
{/if}

{#if isUnknownFriend}
  <Redirect to={UrlBuilder.social.home()} />
{/if}

{#snippet threadActions()}
  {#if selected && !$isSplit}
    <WatchWithThreadButton friend={selected.user} variant="icon" />
    <UserAvatar user={selected.user} size="small" />
  {/if}
{/snippet}

{#snippet viewSwitch()}
  <div class="social-hub-views">
    <SegmentedSelect
      options={viewOptions}
      value={view}
      ariaLabel={m.label_social_hub_views()}
      fill
      onChange={changeView}
    />
  </div>
{/snippet}

{#snippet firstVisit()}
  <SendStarter
    title={m.header_share_first()}
    description={m.text_share_first()}
    descriptionWithoutRatings={m.text_share_first_no_ratings()}
    source="social-first-visit"
  />
{/snippet}

{#snippet friendsError()}
  <SocialLoadError
    title={m.header_share_friends_error()}
    description={m.text_share_error()}
    onRetry={retry}
  />
{/snippet}

<div
  class="trakt-social-hub"
  data-layout={$isSplit ? "split" : "single"}
  class:is-single-pane={!showDetail}
>
  {#if isEmpty && view !== "watch-with"}
    {#if $hasWatchWith}
      {@render viewSwitch()}
    {/if}
    <SocialEmpty />
  {:else}
    <div class="social-hub-body">
      {#if showList}
        <div class="social-hub-list">
          {@render viewSwitch()}

          {#if view === "watch-with"}
            <WatchWithPicker
              recentIds={$friends.map(({ user }) => user.id)}
              isLoadingRecent={$isLoading}
            />
          {:else if view === "titles"}
            <TitlesPanel />
          {:else if $isError}
            {@render friendsError()}
          {:else}
            {#if !$isSplit && fresh.length > 0}
              <NewForYou titles={fresh} />
            {/if}
            {#if !$isSplit && isFirstVisit}
              {@render firstVisit()}
            {/if}
            <FriendList
              friends={$friends}
              titles={$titles}
              isLoading={$isLoading}
              selectedSlug={detailFriend && !isFirstVisit
                ? toUserSlug(detailFriend.user)
                : null}
            />
          {/if}
        </div>
      {/if}

      {#if showDetail}
        <div class="social-hub-detail">
          {#if view === "watch-with"}
            <WatchWithDetail />
          {:else if $isError}
            {@render friendsError()}
          {:else if isFirstVisit}
            <div class="social-hub-first-visit">
              {@render firstVisit()}
            </div>
          {:else if detailFriend}
            {#key detailFriend.user.id}
              <FriendThread friend={detailFriend} />
            {/key}
          {:else if $isLoading || slug != null || $isSplit}
            <FriendThreadSkeleton />
          {/if}
        </div>
      {/if}
    </div>
  {/if}
</div>

<style>
  .trakt-social-hub {
    display: flex;
    flex-direction: column;
    gap: var(--gap-m);

    margin: 0 var(--layout-distance-side);

    .social-hub-body {
      display: grid;
      gap: var(--gap-l);
      align-items: start;
    }

    .social-hub-list {
      display: flex;
      flex-direction: column;
      gap: var(--gap-s);
      min-width: 0;
    }

    .social-hub-detail {
      min-width: 0;
    }

    .social-hub-first-visit {
      width: min(100%, 47rem);
      margin-inline: auto;
      padding-block: var(--gap-xs) var(--gap-m);
    }

    &[data-layout="split"] {
      height: calc(100dvh - var(--navbar-height) - var(--gap-m));

      .social-hub-body {
        flex: 1;
        min-height: 0;

        grid-template-columns: minmax(var(--ni-280), var(--ni-320)) minmax(
            0,
            1fr
          );
        grid-template-rows: minmax(0, 1fr);
      }

      .social-hub-list,
      .social-hub-detail {
        align-self: stretch;
        overflow-y: auto;
      }

      .social-hub-detail {
        padding-inline: var(--gap-s);
      }

      .social-hub-views {
        width: min(100%, var(--ni-320));
      }

      &.is-single-pane .social-hub-body {
        grid-template-columns: minmax(0, 1fr);
      }

      &.is-single-pane .social-hub-list {
        margin-inline: calc(-1 * var(--ni-8));
        padding-inline: var(--ni-8);
      }
    }
  }
</style>
