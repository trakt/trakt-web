<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import { useUser } from "$lib/features/auth/stores/useUser";
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag";
  import * as m from "$lib/features/i18n/messages.ts";
  import UnreadShareBadge from "$lib/features/social-hub/UnreadShareBadge.svelte";
  import { DpadNavigationType } from "$lib/features/navigation/models/DpadNavigationType";
  import { useCurrentUserTier } from "$lib/features/vip-veteran/stores/useCurrentUserTier.ts";
  import RenderForFeature from "$lib/guards/RenderForFeature.svelte";
  import { useActiveLink } from "$lib/stores/useActiveLink.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import ProfileImage from "../../profile-banner/ProfileImage.svelte";

  const { isExpanded = false }: { isExpanded?: boolean } = $props();

  const { user } = useUser();
  const { member } = useCurrentUserTier();
  const { isActive } = useActiveLink(UrlBuilder.profile.me());
</script>

<trakt-profile-button data-hj-suppress data-sentry-mask>
  <Link
    href={UrlBuilder.profile.me()}
    label={m.button_label_user_profile()}
    navigationType={DpadNavigationType.Item}
  >
    <span class="profile-link-avatar">
      <ProfileImage
        --image-size="var(--ni-32)"
        --border-width="var(--border-thickness-xs)"
        name={$user?.name?.first ?? ""}
        src={$user?.avatar?.url ?? ""}
        member={$member}
        isHighlighted={$isActive}
      />
      {#if !isExpanded}
        <RenderForFeature flag={FeatureFlag.SocialHub}>
          {#snippet enabled()}
            <UnreadShareBadge />
          {/snippet}
        </RenderForFeature>
      {/if}
    </span>
    {#if isExpanded}
      <span class="trakt-profile-link-username">{$user?.username}</span>
    {/if}
  </Link>
</trakt-profile-button>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  trakt-profile-button {
    :global(.profile-image) {
      @include for-tablet-sm-and-below() {
        --image-size: var(--ni-24);
      }
    }

    :global(.trakt-link) {
      height: var(--ni-40);

      display: flex;
      align-items: center;
      gap: var(--gap-s);

      text-decoration: none;

      &:focus-visible {
        border-radius: var(--border-radius-xs);
        outline: var(--border-thickness-xs) solid var(--color-link-active);
        outline-offset: var(--gap-xs);
      }
    }

    :global(.trakt-link-active) {
      :global(.profile-image) {
        --color-border-avatar: var(--color-link-active);
      }
    }
  }

  .profile-link-avatar {
    position: relative;
    display: flex;
  }

  .trakt-profile-link-username {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-weight: 500;
  }
</style>
