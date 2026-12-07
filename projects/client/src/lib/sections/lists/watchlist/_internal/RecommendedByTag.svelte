<script lang="ts">
  import AvatarStack from "$lib/components/avatar-stack/AvatarStack.svelte";
  import PopupMenu from "$lib/components/buttons/popup/PopupMenu.svelte";
  import DropdownItem from "$lib/components/dropdown/DropdownItem.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { RecommendedBy } from "$lib/requests/models/RecommendedBy.ts";
  import UserAvatar from "$lib/sections/lists/components/UserAvatar.svelte";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import { toDisplayableName } from "$lib/utils/profile/toDisplayableName.ts";

  const MAX_VISIBLE_AVATARS = 3;

  const { recommendedBy }: { recommendedBy: RecommendedBy } = $props();

  const { track } = useTrack(AnalyticsEvent.SharedByOpen);

  const avatars = $derived(
    recommendedBy.users
      .slice(0, MAX_VISIBLE_AVATARS)
      .map((user) => ({ key: user.key, user })),
  );
  const extraCount = $derived(
    recommendedBy.users.length - avatars.length + recommendedBy.otherCount,
  );
  const label = $derived(
    `${m.list_title_shared_by()} ${recommendedBy.users.map(toDisplayableName).join(", ")}`,
  );
</script>

{#if avatars.length > 0}
  <div class="trakt-recommended-by-tag">
    <PopupMenu
      {label}
      title={m.list_title_shared_by()}
      mode="standalone"
      size="small"
      onclick={() => track()}
    >
      {#snippet icon()}
        <span class="recommended-by-faces">
          <AvatarStack {avatars} linked={false} variant="cutout" />
          {#if extraCount > 0}
            <span class="bold secondary no-wrap">+{extraCount}</span>
          {/if}
        </span>
      {/snippet}

      {#snippet items()}
        {#each recommendedBy.users as user (user.key)}
          <DropdownItem
            href={user.slug ? UrlBuilder.profile.user(user.slug) : undefined}
          >
            <span class="ellipsis">{toDisplayableName(user)}</span>
            {#snippet icon()}
              <span class="recommended-by-row-avatar">
                <UserAvatar {user} size="small" linked={false} />
              </span>
            {/snippet}
          </DropdownItem>
        {/each}
      {/snippet}
    </PopupMenu>
  </div>
{/if}

<style lang="scss">
  .trakt-recommended-by-tag {
    display: flex;
    align-items: center;
    gap: var(--gap-xxs);

    :global(.trakt-popup-menu-button) {
      width: auto;
      height: var(--ni-18);
      padding: 0;
    }

    :global(.trakt-popup-menu-button.has-custom-icon:hover),
    :global(.trakt-popup-menu-button.has-custom-icon[data-popup-state="opened"]) {
      background-color: transparent;
    }

    :global(.trakt-avatar-stack) {
      --avatar-stack-base-size: var(--ni-16);
      --avatar-stack-overlap: calc(-1 * var(--ni-6));
    }
  }

  .recommended-by-faces {
    display: inline-flex;
    align-items: center;
    gap: var(--gap-xxs);
  }

  .recommended-by-row-avatar {
    display: inline-flex;

    :global(.trakt-user-avatar) {
      width: var(--ni-24);
      height: var(--ni-24);
    }
  }
</style>
