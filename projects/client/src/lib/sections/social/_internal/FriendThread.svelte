<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import { useShareThread } from "$lib/features/social-hub/useShareThread";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { ShareFriend } from "$lib/requests/models/ShareFriend";
  import UserAvatar from "$lib/sections/lists/components/UserAvatar.svelte";
  import WatchWithThreadButton from "$lib/sections/watch-with/WatchWithThreadButton.svelte";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import { scrollEndIntoView } from "$lib/utils/actions/scrollEndIntoView";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import { toDisplayableName } from "$lib/utils/profile/toDisplayableName";
  import { toShortName } from "$lib/utils/profile/toShortName";
  import { toUserSlug } from "$lib/utils/profile/toUserSlug";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import { findFirstNewKey } from "./findFirstNewKey";
  import { groupThreadItems } from "./groupThreadItems";
  import SendStarter from "./SendStarter.svelte";
  import SendTitleBar from "./SendTitleBar.svelte";
  import SocialLoadError from "./SocialLoadError.svelte";
  import ThreadDivider from "./ThreadDivider.svelte";
  import ThreadGroupSkeleton from "./ThreadGroupSkeleton.svelte";
  import ThreadItemCard from "./ThreadItemCard.svelte";
  import { toSharedKeys } from "./toSharedKeys";

  const { friend }: { friend: ShareFriend } = $props();

  const isSplit = useMedia(WellKnownMediaQuery.desktop);
  const {
    items,
    isLoading,
    isError,
    retry,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useShareThread(fromRune(() => friend.user.id));

  const groups = $derived(
    groupThreadItems($items, new Date())
      .toReversed()
      .map((group) => ({ ...group, items: group.items.toReversed() })),
  );
  const firstNewKey = $derived(
    findFirstNewKey(groups.flatMap((group) => group.items)),
  );
  const sharedKeys = $derived(toSharedKeys($items));
  const shortName = $derived(toShortName(friend.user, [friend.user]));

  const groupTitles = {
    today: m.header_share_group_today,
    "this-week": m.header_share_group_this_week,
    earlier: m.header_share_group_earlier,
  };
</script>

<section
  class="trakt-friend-thread"
  data-layout={$isSplit ? "split" : "single"}
>
  {#if $isSplit}
    <header class="thread-header">
      <Link
        href={UrlBuilder.profile.user(toUserSlug(friend.user))}
        underline="none"
      >
        <span class="thread-friend">
          <UserAvatar user={friend.user} linked={false} />
          <h2 class="ellipsis">{toDisplayableName(friend.user)}</h2>
        </span>
      </Link>
      <WatchWithThreadButton friend={friend.user} />
    </header>
  {/if}

  <div class="thread-content">
    {#if $isError}
      <SocialLoadError
        title={m.header_share_thread_error()}
        description={m.text_share_thread_error()}
        onRetry={retry}
      />
    {:else if $isLoading}
      <ThreadGroupSkeleton />
    {:else if groups.length === 0}
      <SendStarter
        title={m.header_share_first_friend({ name: shortName })}
        description={m.text_share_first_friend()}
        descriptionWithoutRatings={m.text_share_first_friend_no_ratings()}
        friend={friend.user}
        source="social-thread"
      />
    {:else}
      {#if $hasNextPage}
        <Button
          label={m.button_text_load_more()}
          variant="secondary"
          disabled={$isFetchingNextPage}
          onclick={fetchNextPage}
        >
          {m.button_text_load_more()}
        </Button>
      {/if}

      <div class="thread-messages" use:scrollEndIntoView={$items.at(0)?.key}>
        {#each groups as group (group.id)}
          {@const groupTitle = groupTitles[group.id]()}
          {#if group.items.at(0)?.key === firstNewKey}
            <ThreadDivider
              text={m.text_share_thread_group_new({
                group: groupTitle,
                count: friend.unreadCount,
              })}
              isNew
            />
          {:else}
            <ThreadDivider text={groupTitle} />
          {/if}

          {#each group.items as item, index (item.key)}
            {#if index > 0 && item.key === firstNewKey}
              <ThreadDivider
                text={m.text_share_thread_new_count({
                  count: friend.unreadCount,
                })}
                isNew
              />
            {/if}
            <ThreadItemCard {item} friend={friend.user} />
          {/each}
        {/each}
      </div>
    {/if}
  </div>

  <div class="thread-dock">
    <SendTitleBar friend={friend.user} {sharedKeys} source="social-thread" />
  </div>
</section>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;
  @use "./threadPanel" as *;

  .trakt-friend-thread {
    display: flex;
    flex-direction: column;

    .thread-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--gap-m);

      .thread-friend {
        display: flex;
        align-items: center;
        gap: var(--gap-s);
        min-width: 0;
      }

      h2 {
        min-width: 0;
      }
    }

    .thread-content,
    .thread-messages {
      display: flex;
      flex-direction: column;
      gap: var(--gap-m);
    }

    &[data-layout="split"] {
      @include thread-panel;

      .thread-content {
        @include thread-scroll;
      }
    }

    &[data-layout="single"] {
      --thread-bottom-offset: 0px;

      gap: var(--gap-m);
      min-height: calc(
        100dvh - var(--navbar-height) - var(--thread-bottom-offset)
      );

      @include for-tablet-sm-and-below {
        --thread-bottom-offset: var(--mobile-navbar-height);
      }

      .thread-messages {
        scroll-margin-block-end: calc(
          var(--thread-bottom-offset) + var(--ni-72)
        );
      }

      .thread-dock {
        position: sticky;
        inset-block-end: calc(var(--thread-bottom-offset) - var(--ni-1));
        z-index: var(--layer-raised);

        margin-block-start: auto;
        padding-block: var(--gap-s);
        background: linear-gradient(
          to top,
          var(--color-background) 70%,
          transparent
        );
      }
    }
  }
</style>
