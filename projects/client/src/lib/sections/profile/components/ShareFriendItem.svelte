<script lang="ts">
  import CountBadge from "$lib/components/badge/CountBadge.svelte";
  import { getLocale } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { ShareFriend } from "$lib/requests/models/ShareFriend";
  import { toHumanTimeSince } from "$lib/utils/formatting/date/toHumanTimeSince";
  import { toUserSlug } from "$lib/utils/profile/toUserSlug";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import ProfileItem from "./ProfileItem.svelte";

  const { friend }: { friend: ShareFriend } = $props();

  const subtitle = $derived(
    friend.lastSharedAt == null
      ? undefined
      : toHumanTimeSince(new Date(), friend.lastSharedAt, getLocale()),
  );
</script>

<div class="trakt-share-friend-item">
  <ProfileItem
    profile={friend.user}
    href={UrlBuilder.social.friend(toUserSlug(friend.user))}
    {subtitle}
  />

  {#if friend.unreadCount > 0}
    <div class="share-friend-badge">
      <CountBadge
        count={friend.unreadCount}
        label={m.label_share_new_count()}
      />
    </div>
  {/if}
</div>

<style>
  .trakt-share-friend-item {
    position: relative;
  }

  .share-friend-badge {
    position: absolute;
    top: var(--ni-8);
    inset-inline-end: var(--ni-8);
    pointer-events: none;
  }
</style>
