<script lang="ts">
  import type { Snippet } from "svelte";
  import SectionList from "$lib/components/lists/section-list/SectionList.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { useShareFriends } from "$lib/features/social-hub/useShareFriends";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import ShareFriendItem from "./ShareFriendItem.svelte";

  const { actions }: { actions: Snippet } = $props();

  const { friends, isLoading } = useShareFriends();
  const items = $derived(
    $friends.map((friend) => ({ ...friend, key: friend.user.key })),
  );
</script>

<div class="trakt-social-hub-friends">
  <SectionList
    id={{ scope: "social-hub-list", key: "friends" }}
    {items}
    title={m.list_title_social_hub()}
    --height-list="var(--height-profile-list)"
    drilldown={{
      href: UrlBuilder.social.home(),
      label: m.link_label_open_social_hub(),
      source: { id: "social-hub", type: "friends" },
    }}
    {actions}
  >
    {#snippet empty()}
      {#if !$isLoading}
        {m.text_share_empty_title()}
      {/if}
    {/snippet}

    {#snippet item(friend)}
      <ShareFriendItem {friend} />
    {/snippet}
  </SectionList>
</div>

<style>
  .trakt-social-hub-friends {
    :global(.trakt-list-item-container) {
      gap: var(--ni-0);
    }
  }
</style>
