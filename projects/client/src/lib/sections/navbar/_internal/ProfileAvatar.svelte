<script lang="ts">
  import { useUser } from "$lib/features/auth/stores/useUser";
  import { useCurrentUserTier } from "$lib/features/vip-veteran/stores/useCurrentUserTier.ts";
  import { useActiveLink } from "$lib/stores/useActiveLink.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import ProfileImage from "../../profile-banner/ProfileImage.svelte";

  const { user } = useUser();
  const { member } = useCurrentUserTier();
  const { isActive } = useActiveLink(UrlBuilder.profile.me());
</script>

<span
  class="trakt-profile-avatar"
  aria-hidden="true"
  data-hj-suppress
  data-sentry-mask
>
  <ProfileImage
    --image-size="var(--profile-avatar-size, var(--ni-32))"
    --border-width="var(--border-thickness-xs)"
    name={$user?.name?.first ?? ""}
    src={$user?.avatar?.url ?? ""}
    member={$member}
    isHighlighted={$isActive}
  />
</span>

<style>
  .trakt-profile-avatar {
    display: contents;
  }
</style>
