<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import Redirect from "$lib/components/router/Redirect.svelte";
  import SegmentedSelect from "$lib/components/select/SegmentedSelect.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { useShareFriends } from "$lib/features/social-hub/useShareFriends";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import { toUserSlug } from "$lib/utils/profile/toUserSlug";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import ResponsiveNavbarStateSetter from "../navbar/ResponsiveNavbarStateSetter.svelte";
  import FriendList from "./_internal/FriendList.svelte";
  import FriendThread from "./_internal/FriendThread.svelte";
  import FriendThreadSkeleton from "./_internal/FriendThreadSkeleton.svelte";
  import SocialEmpty from "./_internal/SocialEmpty.svelte";
  import TitlesPanel from "./_internal/TitlesPanel.svelte";

  type SocialView = "friends" | "titles";

  const VIEW_PARAM = "view";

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
    page.url.searchParams.get(VIEW_PARAM) === "titles" ? "titles" : "friends",
  );

  const viewOptions = $derived([
    { value: "friends" as const, text: m.tab_text_social_friends() },
    { value: "titles" as const, text: m.list_title_shared_with_you() },
  ]);

  const { track } = useTrack(AnalyticsEvent.SocialView);

  const changeView = (value: SocialView) => {
    if (value === view) return;

    track({ view: value });
    const url = new URL(page.url);

    if (value === "titles") {
      url.searchParams.set(VIEW_PARAM, value);
    } else {
      url.searchParams.delete(VIEW_PARAM);
    }

    goto(url, { replaceState: true, keepFocus: true, noScroll: true });
  };
</script>

<ResponsiveNavbarStateSetter {header} />

{#if isUnknownFriend}
  <Redirect to={UrlBuilder.social.home()} />
{/if}

<div class="trakt-social-hub" data-layout={isSplit ? "split" : "single"}>
  {#if isEmpty}
    <SocialEmpty />
  {:else}
    <div class="social-hub-body">
      {#if showList}
        <div class="social-hub-list">
          <SegmentedSelect
            options={viewOptions}
            value={view}
            ariaLabel={m.label_social_hub_views()}
            onChange={changeView}
          />

          {#if view === "titles"}
            <TitlesPanel />
          {:else}
            <FriendList
              friends={$friends}
              isLoading={$isLoading}
              selectedSlug={detailFriend ? toUserSlug(detailFriend.user) : null}
            />
          {/if}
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

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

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

        @include for-tablet-lg {
          grid-template-columns: var(--ni-280) minmax(0, 1fr);
        }
      }

      .social-hub-list,
      .social-hub-detail {
        align-self: stretch;
        overflow-y: auto;
      }

      .social-hub-detail {
        padding: var(--gap-xs) var(--gap-s) var(--gap-m);
      }
    }
  }
</style>
