<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
  import type { ShareFriend } from "$lib/requests/models/ShareFriend";
  import { toUserSlug } from "$lib/utils/profile/toUserSlug";
  import FriendRow from "./FriendRow.svelte";
  import FriendRowSkeleton from "./FriendRowSkeleton.svelte";

  type FriendListProps = {
    friends: ReadonlyArray<ShareFriend>;
    isLoading: boolean;
    selectedSlug: string | Nil;
  };

  const { friends, isLoading, selectedSlug }: FriendListProps = $props();

  const SKELETON_COUNT = 6;

  const sharing = $derived(
    friends.filter((friend) => friend.lastSharedAt != null),
  );
  const quiet = $derived(
    friends.filter((friend) => friend.lastSharedAt == null),
  );
</script>

{#if isLoading}
  <div class="trakt-friend-list" aria-hidden="true">
    {#each { length: SKELETON_COUNT }, index (index)}
      <FriendRowSkeleton />
    {/each}
  </div>
{:else}
  <nav class="trakt-friend-list" aria-label={m.tab_text_social_shares()}>
    {#if sharing.length > 0}
      <section class="friend-group">
        <h3 class="label secondary">{m.header_text_social_recent_shares()}</h3>
        {#each sharing as friend (friend.user.id)}
          <FriendRow
            {friend}
            isSelected={toUserSlug(friend.user) === selectedSlug}
          />
        {/each}
      </section>
    {/if}

    {#if quiet.length > 0}
      <section class="friend-group">
        <h3 class="label secondary">{m.header_text_social_nothing_shared()}</h3>
        <div class="friend-grid">
          {#each quiet as friend (friend.user.id)}
            <FriendRow
              {friend}
              variant="compact"
              isSelected={toUserSlug(friend.user) === selectedSlug}
            />
          {/each}
        </div>
      </section>
    {/if}
  </nav>
{/if}

<style>
  .trakt-friend-list {
    display: flex;
    flex-direction: column;
    gap: var(--gap-l);
  }

  .friend-group {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xxs);

    h3 {
      padding-inline: var(--ni-12);
      padding-block-end: var(--gap-xs);
    }
  }

  .friend-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--gap-xxs);
  }
</style>
