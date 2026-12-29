<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import { useUser } from "$lib/features/auth/stores/useUser";
  import * as m from "$lib/features/i18n/messages.ts";
  import { DpadNavigationType } from "$lib/features/navigation/models/DpadNavigationType";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import ProfileAvatar from "../_internal/ProfileAvatar.svelte";

  const { isExpanded = false }: { isExpanded?: boolean } = $props();

  const { user } = useUser();
</script>

<trakt-profile-button data-hj-suppress data-sentry-mask>
  <Link
    href={UrlBuilder.profile.me()}
    label={m.button_label_user_profile()}
    navigationType={DpadNavigationType.Item}
  >
    <ProfileAvatar />
    {#if isExpanded}
      <span class="trakt-profile-link-username">{$user?.username}</span>
    {/if}
  </Link>
</trakt-profile-button>

<style lang="scss">
  trakt-profile-button {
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

  .trakt-profile-link-username {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-weight: 500;
  }
</style>
