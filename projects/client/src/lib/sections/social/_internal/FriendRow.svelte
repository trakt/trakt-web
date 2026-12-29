<script lang="ts">
  import CountBadge from "$lib/components/badge/CountBadge.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import { getLocale } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import UserAvatar from "$lib/sections/lists/components/UserAvatar.svelte";
  import { toDisplayableName } from "$lib/utils/profile/toDisplayableName";
  import { toUserSlug } from "$lib/utils/profile/toUserSlug";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import type { FriendRowProps } from "./FriendRowProps";
  import { toFriendLine } from "./toFriendLine";

  const { friend, titles, isSelected }: FriendRowProps = $props();

  const isUnread = $derived(friend.unreadCount > 0);
  const line = $derived(
    toFriendLine({ friend, titles, now: new Date(), locale: getLocale() }),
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
    class:is-unread={isUnread}
  >
    <UserAvatar user={friend.user} linked={false} />

    <div class="friend-text">
      <div class="friend-line">
        <p class="bold ellipsis">{toDisplayableName(friend.user)}</p>
        {#if isUnread}
          <CountBadge
            count={friend.unreadCount}
            label={m.label_share_new_count()}
          />
        {/if}
      </div>
      <div class="friend-line">
        <p class="friend-last small ellipsis">{line.text}</p>
        {#if line.time}
          <span class="friend-time small no-wrap">{line.time}</span>
        {/if}
      </div>
    </div>
  </div>
</Link>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-friend-row {
    display: flex;
    align-items: center;
    gap: var(--gap-s);

    height: var(--ni-64);
    padding-inline: var(--ni-12);
    box-sizing: border-box;

    color: var(--color-text-primary);
    border-radius: var(--border-radius-l);
    transition: background-color var(--transition-increment) ease-in-out;

    .friend-text {
      display: flex;
      flex-direction: column;
      gap: var(--ni-2);
      flex: 1;
      min-width: 0;
    }

    .friend-line {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--gap-s);
      min-width: 0;

      p {
        min-width: 0;
      }

      .friend-time {
        flex-shrink: 0;
        color: var(--color-text-secondary);
      }
    }

    &:not(.is-unread) .friend-line .friend-last {
      color: var(--color-text-secondary);
    }

    &.is-selected {
      background-color: color-mix(
        in srgb,
        var(--color-background-purple) 14%,
        transparent
      );
    }

    @include for-mouse {
      &:not(.is-selected):hover {
        background-color: var(--color-card-background);
      }
    }
  }
</style>
