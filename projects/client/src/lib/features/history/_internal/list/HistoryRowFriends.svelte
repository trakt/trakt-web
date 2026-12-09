<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { MediaSocialQueryTarget } from "$lib/requests/queries/media/mediaSocialQuery.ts";
  import UserAvatar from "$lib/sections/lists/components/UserAvatar.svelte";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import type { FriendsLineMessages } from "./FriendsLineMessages.ts";
  import { toFriendsLine } from "./toFriendsLine.ts";
  import { toHistoryFriend } from "./toHistoryFriend.ts";
  import { useHistoryFriends } from "./useHistoryFriends.ts";

  const MAX_FACES = 3;

  const {
    targets,
    isShort,
  }: {
    targets: ReadonlyArray<MediaSocialQueryTarget>;
    isShort: boolean;
  } = $props();

  const messages: FriendsLineMessages = {
    one: m.text_history_friends_one,
    two: m.text_history_friends_two,
    three: m.text_history_friends_three,
    many: m.text_history_friends_many,
    shortOne: m.text_history_friends_short_one,
    shortMany: m.text_history_friends_short_many,
  };

  const users = $derived(useHistoryFriends(targets));
  const friends = $derived($users.map(toHistoryFriend));
  const segments = $derived(toFriendsLine({ friends, isShort, messages }));
</script>

{#if $users.length > 0}
  <div class="history-row-friends">
    <div class="history-row-faces">
      {#each $users.slice(0, MAX_FACES) as user (user.id)}
        <UserAvatar {user} size="small" linked={false} />
      {/each}
    </div>
    <p class="history-row-friends-line secondary ellipsis">
      {#each segments as segment, index (index)}
        {#if segment.type === "text"}
          {segment.text}
        {:else if segment.friend.slug}
          <Link
            href={UrlBuilder.profile.user(segment.friend.slug)}
            color="inherit"
          >
            {segment.friend.name}
          </Link>
        {:else}
          {segment.friend.name}
        {/if}
      {/each}
    </p>
  </div>
{/if}

<style>
  .history-row-friends {
    display: flex;
    align-items: center;
    gap: var(--ni-8);
    min-width: 0;
  }

  .history-row-faces {
    display: flex;
    flex-shrink: 0;

    :global(.trakt-user-avatar) {
      --user-avatar-border: var(--ni-2) solid var(--color-background);

      width: var(--ni-20);
      height: var(--ni-20);
    }

    :global(.trakt-user-avatar + .trakt-user-avatar) {
      margin-inline-start: calc(-1 * var(--ni-6));
    }
  }

  .history-row-friends-line {
    min-width: 0;
    font-size: var(--row-line-size, var(--font-size-text-small));

    :global(a.trakt-link) {
      text-decoration-thickness: var(--ni-1);
    }

    @media (hover: hover) {
      :global(a.trakt-link:hover) {
        color: var(--color-text-primary);
      }
    }
  }
</style>
