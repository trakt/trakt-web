<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import { useShareThread } from "$lib/features/social-hub/useShareThread";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { ShareFriend } from "$lib/requests/models/ShareFriend";
  import UserAvatar from "$lib/sections/lists/components/UserAvatar.svelte";
  import { scrollEndIntoView } from "$lib/utils/actions/scrollEndIntoView";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import { toDisplayableName } from "$lib/utils/profile/toDisplayableName";
  import { toUserSlug } from "$lib/utils/profile/toUserSlug";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import { groupThreadItems } from "./groupThreadItems";
  import ThreadItemCard from "./ThreadItemCard.svelte";
  import ThreadGroupSkeleton from "./ThreadGroupSkeleton.svelte";

  const { friend }: { friend: ShareFriend } = $props();

  const { items, isLoading, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useShareThread(fromRune(() => friend.user.id));

  const groups = $derived(
    groupThreadItems($items, new Date())
      .toReversed()
      .map((group) => ({ ...group, items: group.items.toReversed() })),
  );
  const name = $derived(toDisplayableName(friend.user));
  const profileHref = $derived(
    UrlBuilder.profile.user(toUserSlug(friend.user)),
  );

  const groupTitles = {
    today: m.header_share_group_today,
    "this-week": m.header_share_group_this_week,
    earlier: m.header_share_group_earlier,
  };
</script>

<section class="trakt-friend-thread">
  <header class="thread-header">
    <UserAvatar user={friend.user} linked={false} />

    <div class="thread-title">
      <h2 class="ellipsis">
        <Link href={profileHref} color="quiet">{name}</Link>
      </h2>
      <p class="small secondary">
        {#if friend.unreadCount > 0}
          {m.text_share_thread_new_count({ count: friend.unreadCount })}
        {/if}
      </p>
    </div>

    <Button
      href={profileHref}
      label={m.button_text_share_friend_profile()}
      variant="secondary"
      color="default"
      size="small"
    >
      {m.button_text_share_friend_profile()}
    </Button>
  </header>

  {#if $isLoading}
    <ThreadGroupSkeleton />
  {:else if groups.length === 0}
    <p class="secondary">{m.text_share_thread_empty({ name })}</p>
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

    <div class="thread-messages" use:scrollEndIntoView>
      {#each groups as group (group.id)}
        <div class="thread-group">
          <h3 class="label secondary">{groupTitles[group.id]()}</h3>
          {#each group.items as item (item.key)}
            <ThreadItemCard {item} friend={friend.user} />
          {/each}
        </div>
      {/each}
    </div>
  {/if}
</section>

<style>
  .trakt-friend-thread {
    display: flex;
    flex-direction: column;
    gap: var(--gap-m);

    max-width: var(--ni-768);

    .thread-header {
      display: flex;
      align-items: center;
      gap: var(--gap-s);

      min-height: var(--ni-52);

      .thread-title {
        flex: 1;
        min-width: 0;
      }
    }

    .thread-messages {
      display: flex;
      flex-direction: column;
      gap: var(--gap-l);
      scroll-margin-block-end: calc(
        var(--mobile-navbar-height) + var(--gap-m)
      );
    }

    .thread-group {
      display: flex;
      flex-direction: column;
      gap: var(--gap-m);

      h3 {
        display: flex;
        align-items: center;
        gap: var(--gap-s);

        &::after {
          content: "";
          flex: 1;
          height: var(--ni-1);
          background-color: color-mix(
            in srgb,
            var(--color-text-primary) 10%,
            transparent
          );
        }
      }
    }
  }
</style>
