<script lang="ts">
  import SettingsButton from "$lib/components/buttons/settings/SettingsButton.svelte";
  import ShareButton from "$lib/components/buttons/share/ShareButton.svelte";
  import { useIsMe } from "$lib/features/auth/stores/useIsMe";
  import { useUser } from "$lib/features/auth/stores/useUser";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import ProfileOverflowMenu from "$lib/sections/profile-banner/ProfileOverflowMenu.svelte";
  import { toDisplayableName } from "$lib/utils/profile/toDisplayableName";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import type { DisplayableProfileProps } from "../../DisplayableProfileProps.ts";
  import ProfileFollowButton from "./ProfileFollowButton.svelte";

  const { profile, slug }: DisplayableProfileProps = $props();

  const { user, blocked } = useUser();
  const { isMe } = $derived(useIsMe(slug));

  const shareableSlug = $derived($isMe ? $user.slug : slug);
  const isBlocked = $derived($blocked.has(slug));
</script>

<div class="trakt-profile-header-actions">
  <RenderFor audience="authenticated">
    {#if !$isMe && !isBlocked}
      <ProfileFollowButton {slug} name={toDisplayableName(profile)} />
    {/if}
  </RenderFor>
  <ShareButton
    title={profile.name.first}
    urlOverride={UrlBuilder.profile.user(shareableSlug)}
    source={{ id: "profile", type: $isMe ? "own" : "other" }}
  />
  <RenderFor audience="authenticated">
    {#if $isMe}
      <SettingsButton style="action" />
    {:else}
      <ProfileOverflowMenu {profile} {slug} />
    {/if}
  </RenderFor>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-profile-header-actions {
    flex: none;

    display: flex;
    align-items: center;
    gap: var(--ni-2);

    :global(svg) {
      width: var(--ni-20);
      height: var(--ni-20);
    }

    :global(.trakt-popup-menu-button) {
      @include for-mouse() {
        &:hover {
          background-color: color-mix(
            in srgb,
            var(--color-foreground) 10%,
            transparent
          );
          color: inherit;
        }
      }
    }
  }
</style>
