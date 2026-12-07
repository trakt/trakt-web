<script lang="ts">
  import CountBadge from "$lib/components/badge/CountBadge.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import { getLocale } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { ShareFriend } from "$lib/requests/models/ShareFriend";
  import UserAvatar from "$lib/sections/lists/components/UserAvatar.svelte";
  import { toHumanTimeAgo } from "$lib/utils/formatting/date/toHumanTimeAgo";
  import { toDisplayableName } from "$lib/utils/profile/toDisplayableName";
  import { toUserSlug } from "$lib/utils/profile/toUserSlug";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";

  const { friend, isSelected }: { friend: ShareFriend; isSelected: boolean } =
    $props();

  const subtitle = $derived(
    friend.lastSharedAt == null
      ? m.text_share_friend_nothing_shared()
      : m.text_share_friend_last_shared({
          time: toHumanTimeAgo(new Date(), friend.lastSharedAt, getLocale()),
        }),
  );
</script>

<Link
  href={UrlBuilder.social.friend(toUserSlug(friend.user))}
  label={toDisplayableName(friend.user)}
  underline="none"
>
  <div
    class="trakt-friend-row"
    class:is-selected={isSelected}
    class:has-unread={friend.unreadCount > 0}
  >
    <UserAvatar user={friend.user} linked={false} />

    <div class="friend-text">
      <p class="bold ellipsis">{toDisplayableName(friend.user)}</p>
      <p class="small secondary ellipsis">{subtitle}</p>
    </div>

    {#if friend.unreadCount > 0}
      <CountBadge
        count={friend.unreadCount}
        label={m.label_share_new_count()}
      />
    {/if}
  </div>
</Link>

<style>
  .trakt-friend-row {
    display: flex;
    align-items: center;
    gap: var(--gap-s);

    height: var(--ni-64);
    padding-inline: var(--ni-12);
    box-sizing: border-box;

    border-radius: var(--border-radius-l);
    transition: background-color var(--transition-increment) ease-in-out;

    .friend-text {
      display: flex;
      flex-direction: column;
      flex: 1;
      min-width: 0;
    }

    &.is-selected {
      background-color: var(--color-card-background);
    }

    @media (hover: hover) {
      &:hover {
        background-color: var(--color-card-background);
      }
    }
  }
</style>
