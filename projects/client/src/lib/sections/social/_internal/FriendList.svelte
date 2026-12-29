<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
  import type { ShareFriend } from "$lib/requests/models/ShareFriend";
  import type { ShareTitle } from "$lib/requests/models/ShareTitle";
  import { toUserSlug } from "$lib/utils/profile/toUserSlug";
  import FriendRow from "./FriendRow.svelte";
  import FriendRowSkeleton from "./FriendRowSkeleton.svelte";

  type FriendListProps = {
    friends: ReadonlyArray<ShareFriend>;
    titles: ReadonlyArray<ShareTitle>;
    isLoading: boolean;
    selectedSlug: string | Nil;
  };

  const { friends, titles, isLoading, selectedSlug }: FriendListProps =
    $props();

  const SKELETON_COUNT = 6;
</script>

{#if isLoading}
  <div class="trakt-friend-list" aria-hidden="true">
    {#each { length: SKELETON_COUNT }, index (index)}
      <FriendRowSkeleton />
    {/each}
  </div>
{:else}
  <nav class="trakt-friend-list" aria-label={m.tab_text_social_shares()}>
    {#each friends as friend (friend.user.id)}
      <FriendRow
        {friend}
        {titles}
        isSelected={toUserSlug(friend.user) === selectedSlug}
      />
    {/each}
  </nav>
{/if}

<style>
  .trakt-friend-list {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xxs);
  }
</style>
