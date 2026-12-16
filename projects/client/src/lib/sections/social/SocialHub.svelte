<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import Redirect from "$lib/components/router/Redirect.svelte";
  import SegmentedSelect from "$lib/components/select/SegmentedSelect.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { useShareFriends } from "$lib/features/social-hub/useShareFriends";
  import MatchDrawerHost from "$lib/sections/profile/_internal/MatchDrawerHost.svelte";
  import {
    profileDrawerNavigation,
    ProfileDrawers,
  } from "$lib/sections/profile/_internal/profileDrawerNavigation.ts";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import { toUserSlug } from "$lib/utils/profile/toUserSlug";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import ResponsiveNavbarStateSetter from "../navbar/ResponsiveNavbarStateSetter.svelte";
  import FriendList from "./_internal/FriendList.svelte";
  import FriendThread from "./_internal/FriendThread.svelte";
  import FriendThreadSkeleton from "./_internal/FriendThreadSkeleton.svelte";
  import SocialColumn from "./_internal/SocialColumn.svelte";
  import SocialEmpty from "./_internal/SocialEmpty.svelte";
  import TitlesPanel from "./_internal/TitlesPanel.svelte";

  type SocialView = "friends" | "titles";

  // Not "view": that one opens drawers, and the match drawer opens here.
  const LIST_PARAM = "list";

  const LIST_WIDTH = "var(--ni-300)";
  const GUTTER = "var(--ni-40)";
  const HUB_WIDTH = `calc(${LIST_WIDTH} + ${GUTTER} + var(--ni-768))`;

  const { slug }: { slug?: string } = $props();

  const { friends, isLoading } = useShareFriends();
  const isTablet = useMedia(WellKnownMediaQuery.tabletLarge);
  const isDesktop = useMedia(WellKnownMediaQuery.desktop);
  const isSplit = $derived($isTablet || $isDesktop);

  const hasShares = $derived($friends.some(({ lastSharedAt }) => lastSharedAt));
  const isEmpty = $derived(!$isLoading && !hasShares && slug == null);

  const selected = $derived(
    slug == null
      ? undefined
      : $friends.find(({ user }) => toUserSlug(user) === slug),
  );
  const detailFriend = $derived(
    selected ?? (slug == null && isSplit ? $friends.at(0) : undefined),
  );
  const isUnknownFriend = $derived(
    slug != null && !$isLoading && selected == null,
  );

  const showList = $derived(isSplit || slug == null);
  const showDetail = $derived(isSplit || slug != null);

  const header = $derived({
    title: m.page_title_social_hub(),
    back:
      slug != null && !isSplit
        ? {
            href: UrlBuilder.social.home(),
            label: m.button_label_social_hub(),
          }
        : undefined,
  });

  const view = $derived<SocialView>(
    page.url.searchParams.get(LIST_PARAM) === "titles" ? "titles" : "friends",
  );

  const viewOptions = $derived([
    { value: "friends" as const, text: m.tab_text_social_friends() },
    { value: "titles" as const, text: m.list_title_shared_with_you() },
  ]);

  const { drawer, close } = $derived(
    profileDrawerNavigation(page.url.searchParams),
  );

  const { track } = useTrack(AnalyticsEvent.SocialView);

  const changeView = (value: SocialView) => {
    if (value === view) return;

    track({ view: value });
    const url = new URL(page.url);

    if (value === "titles") {
      url.searchParams.set(LIST_PARAM, value);
    } else {
      url.searchParams.delete(LIST_PARAM);
    }

    goto(url, { replaceState: true, keepFocus: true, noScroll: true });
  };
</script>

<ResponsiveNavbarStateSetter
  {header}
  contentWidth={isSplit ? HUB_WIDTH : null}
/>

{#if isUnknownFriend}
  <Redirect to={UrlBuilder.social.home()} />
{/if}

<div
  class="trakt-social-hub"
  data-layout={isSplit ? "split" : "single"}
  style:--social-hub-width={HUB_WIDTH}
  style:--social-list-width={LIST_WIDTH}
  style:--social-gutter={GUTTER}
>
  {#if isEmpty}
    <SocialEmpty />
  {:else}
    <div class="social-hub-body">
      {#if showList}
        <div class="social-hub-list">
          <SocialColumn>
            {#snippet head()}
              <SegmentedSelect
                options={viewOptions}
                value={view}
                ariaLabel={m.label_social_hub_views()}
                onChange={changeView}
              />
            {/snippet}

            {#if view === "titles"}
              <TitlesPanel />
            {:else}
              <FriendList
                friends={$friends}
                isLoading={$isLoading}
                selectedSlug={detailFriend
                  ? toUserSlug(detailFriend.user)
                  : null}
              />
            {/if}
          </SocialColumn>
        </div>
      {/if}

      {#if showDetail}
        <div class="social-hub-detail">
          {#if detailFriend}
            {#key detailFriend.user.id}
              <FriendThread friend={detailFriend} />
            {/key}
          {:else if $isLoading || slug != null || isSplit}
            <FriendThreadSkeleton />
          {/if}
        </div>
      {/if}
    </div>
  {/if}
</div>

{#if drawer === ProfileDrawers.Match && detailFriend}
  <MatchDrawerHost
    slug={toUserSlug(detailFriend.user)}
    profile={detailFriend.user}
    onClose={close}
    closesOnBack
  />
{/if}

<style>
  .trakt-social-hub {
    margin-inline: max(
      var(--layout-distance-side),
      calc((100% - var(--social-hub-width)) / 2)
    );

    .social-hub-list,
    .social-hub-detail {
      display: flex;
      flex-direction: column;
      min-width: 0;
      min-height: 0;
    }

    &[data-layout="split"] {
      --social-column-overflow: auto;
      --social-column-bleed: var(--ni-16);

      height: calc(100dvh - var(--navbar-height) - var(--gap-m));

      .social-hub-body {
        display: grid;
        grid-template-columns: var(--social-list-width) minmax(0, 1fr);
        grid-template-rows: minmax(0, 1fr);
        column-gap: var(--social-gutter);

        height: 100%;
      }
    }
  }
</style>
