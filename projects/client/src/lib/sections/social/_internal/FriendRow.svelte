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

  type FriendRowProps = {
    friend: ShareFriend;
    isSelected: boolean;
    variant?: "default" | "compact";
  };

  const { friend, isSelected, variant = "default" }: FriendRowProps = $props();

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
  color="inherit"
  underline="none"
>
  <div
    class="trakt-friend-row"
    data-variant={variant}
    class:is-selected={isSelected}
    class:has-unread={friend.unreadCount > 0}
  >
    {#if variant === "compact"}
      <UserAvatar user={friend.user} size="small" linked={false} />
      <p class="friend-name ellipsis">{toDisplayableName(friend.user)}</p>
    {:else}
      <UserAvatar user={friend.user} linked={false} />

      <div class="friend-text">
        <p class="bold ellipsis">{toDisplayableName(friend.user)}</p>
        <p class="friend-subtitle small ellipsis">{subtitle}</p>
      </div>
    {/if}

    {#if friend.unreadCount > 0}
      <CountBadge
        count={friend.unreadCount}
        label={m.label_share_new_count()}
        variant="neutral"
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

    .friend-subtitle {
      color: var(--color-text-secondary);
    }

    &[data-variant="compact"] {
      gap: var(--gap-xs);
      height: var(--ni-48);
      padding-inline: var(--ni-8);

      .friend-name {
        flex: 1;
        min-width: 0;
        color: var(--color-text-secondary);
        transition: color var(--transition-increment) ease-in-out;
      }

      &.is-selected .friend-name {
        color: var(--color-text-primary);
      }

      @media (hover: hover) {
        &:hover .friend-name {
          color: var(--color-text-primary);
        }
      }
    }

    &.is-selected {
      background-color: color-mix(
        in srgb,
        var(--color-text-primary) 7%,
        transparent
      );
    }

    @media (hover: hover) {
      &:hover {
        background-color: color-mix(
          in srgb,
          var(--color-text-primary) 7%,
          transparent
        );
      }
    }
  }
</style>
