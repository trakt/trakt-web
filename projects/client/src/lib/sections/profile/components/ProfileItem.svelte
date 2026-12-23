<script lang="ts">
  import { dPadTrigger } from "$lib/components/card/_internal/dPadTrigger";
  import Link from "$lib/components/link/Link.svelte";
  import { DpadNavigationType } from "$lib/features/navigation/models/DpadNavigationType";
  import { useNavigation } from "$lib/features/navigation/useNavigation";
  import type { UserProfile } from "$lib/requests/models/UserProfile";
  import ProfileImage from "$lib/sections/profile-banner/ProfileImage.svelte";
  import { toDisplayableName } from "$lib/utils/profile/toDisplayableName";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import type { Snippet } from "svelte";

  const {
    profile,
    href,
    subtitle,
    badge,
  }: {
    profile: UserProfile;
    href?: string;
    subtitle?: string;
    badge?: Snippet;
  } = $props();
  const { navigation } = useNavigation();
</script>

<div
  class="trakt-profile-item"
  role="button"
  tabindex="0"
  data-dpad-navigation={DpadNavigationType.Item}
  data-navigation-type={$navigation}
  use:dPadTrigger={".trakt-link"}
>
  <Link
    focusable={false}
    href={href ?? UrlBuilder.profile.user(profile.slug ?? "")}
    color="inherit"
  >
    <ProfileImage
      --image-size="calc(var(--width-profile-item) * 0.8)"
      --border-width="var(--border-thickness-xs)"
      name={profile.name.first}
      src={profile.avatar.url}
      member={profile}
    />
  </Link>
  <div class="profile-footer">
    <div class="profile-name">
      <p class="bold ellipsis">{toDisplayableName(profile)}</p>
      {@render badge?.()}
    </div>
    {#if subtitle}
      <p class="small secondary ellipsis">{subtitle}</p>
    {/if}
  </div>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-profile-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    flex-shrink: 0;

    gap: var(--gap-xs);

    width: var(--width-profile-item);
    height: var(--height-profile-item);

    padding: var(--ni-10) var(--ni-0);
    box-sizing: border-box;

    overflow: visible;

    &[data-navigation-type="dpad"] {
      &:focus-within {
        outline: var(--border-thickness-xs) solid var(--color-link-active);
        outline-offset: calc(-1 * var(--border-thickness-xs));

        border-radius: var(--border-radius-s);
      }
    }
  }

  .trakt-profile-item {
    :global(.trakt-profile-image.is-classic.is-vip)::before {
      --offset: calc(-1 * var(--border-thickness-s));

      content: "";
      position: absolute;
      opacity: 0;

      top: var(--offset);
      inset-inline-start: var(--offset);
      inset-inline-end: var(--offset);
      bottom: var(--offset);

      background: conic-gradient(
        from 0deg,
        transparent 0deg,
        var(--color-border-vip-avatar) 45deg,
        transparent 90deg
      );

      border-radius: 50%;
      z-index: var(--layer-background);
    }

    :global(.trakt-profile-image) {
      background-color: var(--color-card-background);
      border-radius: 50%;

      box-shadow: var(--shadow-base);
    }

    :global(.trakt-profile-image.is-classic) {
      :global(.profile-image) {
        transition: outline var(--transition-increment) ease-in-out;
      }

      @include for-mouse {
        &:hover {
          :global(.profile-image) {
            outline: var(--border-thickness-s) solid var(--color-border-avatar);
          }

          &::before {
            animation: fade-rotate calc(4 * var(--transition-increment))
              ease-in-out;
          }
        }
      }
    }
  }

  .profile-footer {
    display: flex;
    flex-direction: column;
    align-items: center;

    width: 100%;
    padding: 0 var(--ni-4);
    box-sizing: border-box;

    p {
      max-width: 100%;
    }

    .profile-name {
      display: flex;
      align-items: center;
      gap: var(--gap-xxs);
      max-width: 100%;

      :global(.trakt-count-badge) {
        flex-shrink: 0;
      }
    }
  }
</style>
