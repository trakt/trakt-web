<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import UserTierRing from "$lib/features/vip-veteran/UserTierRing.svelte";
  import type { UserProfile } from "$lib/requests/models/UserProfile";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import type { Snippet } from "svelte";

  type UserAvatarProps = {
    user: Pick<UserProfile, "avatar" | "slug" | "username" | "isVip"> &
      Partial<Pick<UserProfile, "veteran" | "isDirector">>;
    size?: "tiny" | "small" | "large";
    icon?: Snippet;
    onClick?: () => void;
    linked?: boolean;
  };

  const {
    user,
    size = "large",
    icon,
    onClick,
    linked = true,
  }: UserAvatarProps = $props();

  let failedUrl = $state<string>();
  const hasPhoto = $derived(
    user.avatar.url !== user.avatar.fallback && failedUrl !== user.avatar.url,
  );
  const alt = $derived(
    hasPhoto
      ? m.image_alt_user_avatar({ username: user.username })
      : m.image_alt_user_no_photo({ username: user.username }),
  );
</script>

{#snippet avatar()}
  <div
    class="trakt-user-avatar"
    class:trakt-vip-user={user.isVip}
    data-size={size}
  >
    <UserTierRing member={user}>
      <CrossOriginImage
        src={user.avatar.url}
        fallback={user.avatar.fallback}
        {alt}
        onerror={() => (failedUrl = user.avatar.url)}
      />
    </UserTierRing>

    {#if icon}
      {@render icon()}
    {/if}
  </div>
{/snippet}

{#if linked && user.slug}
  <Link href={UrlBuilder.profile.user(user.slug)} onclick={onClick}>
    {@render avatar()}
  </Link>
{:else}
  {@render avatar()}
{/if}

<style>
  .trakt-user-avatar {
    width: var(--ni-44);
    height: var(--ni-44);
    flex-shrink: 0;

    &[data-size="tiny"] {
      width: var(--ni-16);
      height: var(--ni-16);
    }

    &[data-size="small"] {
      width: var(--ni-32);
      height: var(--ni-32);
    }

    :global(.trakt-user-tier-ring.is-classic img) {
      border-radius: 50%;
      box-sizing: border-box;

      width: 100%;
      height: 100%;

      border: var(--user-avatar-border, var(--ni-2) solid var(--shade-10));
    }

    &.trakt-vip-user {
      :global(.trakt-user-tier-ring.is-classic img) {
        border: var(
          --user-avatar-border,
          var(--ni-2) solid var(--color-border-vip-avatar)
        );
      }
    }
  }
</style>
