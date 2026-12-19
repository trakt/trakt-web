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

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-social-hub-friends {
    --width-profile-item: var(--ni-104);
    --height-profile-item: calc(
      var(--ni-10) + var(--width-profile-item) * 0.8 + var(--gap-xs) +
        var(--ni-16) + var(--ni-14) + var(--ni-8)
    );
    --height-list: calc(
      var(--height-profile-item) + var(--layout-scrollbar-width)
    );

    @include for-tablet-sm-and-below {
      --width-profile-item: var(--min-profile-item-width);
    }

    :global(.trakt-list-item-container) {
      gap: var(--ni-0);
    }
  }
</style>
