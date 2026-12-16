<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import { useDiscover } from "$lib/features/filters/useDiscover.ts";
  import { useShareThread } from "$lib/features/social-hub/useShareThread";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { ShareFriend } from "$lib/requests/models/ShareFriend";
  import UserAvatar from "$lib/sections/lists/components/UserAvatar.svelte";
  import { useMatch } from "$lib/sections/profile/_internal/useMatch.ts";
  import MatchPill from "$lib/sections/profile/components/MatchPill.svelte";
  import { scrollEndIntoView } from "$lib/utils/actions/scrollEndIntoView";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import { toDisplayableName } from "$lib/utils/profile/toDisplayableName";
  import { toUserSlug } from "$lib/utils/profile/toUserSlug";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import { groupThreadItems } from "./groupThreadItems";
  import SocialColumn from "./SocialColumn.svelte";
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
  const slug = $derived(toUserSlug(friend.user));
  const profileHref = $derived(UrlBuilder.profile.user(slug));

  const { mode } = useDiscover();
  const { match, isLoading: isMatchLoading } = $derived(
    useMatch({ slug, mode: $mode }),
  );
  // An empty match scores 0, and "0%" is no header for a friend.
  const hasMatch = $derived($isMatchLoading || ($match?.score ?? 0) > 0);

  const groupTitles = {
    today: m.header_share_group_today,
    "this-week": m.header_share_group_this_week,
    earlier: m.header_share_group_earlier,
  };
</script>

<section class="trakt-friend-thread">
  <SocialColumn>
    {#snippet head()}
      <header class="thread-header">
        <div class="thread-avatar" aria-hidden="true">
          <Link href={profileHref} underline="none" focusable={false}>
            <UserAvatar user={friend.user} linked={false} />
          </Link>
        </div>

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

        {#if hasMatch}
          <MatchPill {slug} variant="verdict" />
        {/if}
      </header>
    {/snippet}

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
  </SocialColumn>
</section>

<style>
  .trakt-friend-thread {
    display: flex;
    flex-direction: column;
    flex: 1;

    min-height: 0;

    .thread-header {
      display: flex;
      align-items: center;
      gap: var(--gap-s);

      width: 100%;

      .thread-avatar :global(.trakt-user-avatar) {
        width: var(--ni-36);
        height: var(--ni-36);
      }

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
