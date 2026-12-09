<script lang="ts">
  import type { TieredUser } from "$lib/features/vip-veteran/TieredUser.ts";
  import type { UserProfile } from "$lib/requests/models/UserProfile.ts";
  import ProfileImage from "$lib/sections/profile-banner/ProfileImage.svelte";
  import type { Snippet } from "svelte";

  const {
    name,
    avatar,
    isEditable,
    isFaceted = false,
    member = null,
    badge,
  }: {
    name: string;
    avatar: UserProfile["avatar"];
    isEditable: boolean;
    isFaceted?: boolean;
    // The member whose tier ring frames the face, while tier rings are on;
    // otherwise the header draws its own ring.
    member?: TieredUser | null;
    badge?: Snippet;
  } = $props();
</script>

<!-- The ring is drawn here, a hairline of space off the photo, so
     ProfileImage's own stroke and glow are switched off (border 0, no VIP). -->
<div class="trakt-profile-tier-avatar" data-has-ring={member != null}>
  {#if member == null}
    <span
      class="tier-avatar-ring"
      class:is-faceted={isFaceted}
      aria-hidden="true"
    ></span>
  {/if}
  <span class="tier-avatar-photo">
    <ProfileImage
      {name}
      src={avatar.url}
      {isEditable}
      {member}
      ringMotion="live"
      --image-size="var(--tier-avatar-photo-size)"
      --border-width="0px"
      {badge}
    />
  </span>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-profile-tier-avatar {
    --tier-avatar-size: var(--ni-136);
    --tier-avatar-gap: var(--ni-8);
    --tier-avatar-ring-width: calc(var(--ni-2) + var(--ni-1) / 2);
    --tier-avatar-photo-size: calc(
      var(--tier-avatar-size) - 2 * var(--tier-avatar-gap)
    );

    position: relative;
    flex: none;

    inline-size: var(--tier-avatar-size);
    block-size: var(--tier-avatar-size);

    @include for-tablet-sm-and-below {
      --tier-avatar-size: var(--ni-96);
      --tier-avatar-gap: var(--ni-6);
      --tier-avatar-ring-width: var(--ni-2);
    }
  }

  // The member ring sits inside the photo's own box, so the photo fills the
  // whole slot.
  .trakt-profile-tier-avatar[data-has-ring="true"] {
    --tier-avatar-photo-size: var(--tier-avatar-size);

    .tier-avatar-photo {
      inset: 0;
    }
  }

  .tier-avatar-ring {
    position: absolute;
    inset: 0;

    padding: var(--tier-avatar-ring-width);
    border-radius: 50%;
    background: var(--tier-ring);

    mask:
      linear-gradient(#000 0 0) content-box,
      linear-gradient(#000 0 0);
    mask-composite: exclude;
  }

  // Diamond facets turn slowly, the way the Diamond tier ring does.
  @media (prefers-reduced-motion: no-preference) {
    .tier-avatar-ring.is-faceted {
      animation: tier-facet-spin 14s linear infinite;
    }
  }

  @keyframes tier-facet-spin {
    to {
      transform: rotate(360deg);
    }
  }

  .tier-avatar-photo {
    position: absolute;
    inset: var(--tier-avatar-gap);

    display: block;
    border-radius: 50%;
    box-shadow: 0 var(--ni-18) var(--ni-40)
      color-mix(in srgb, var(--shade-1000) 45%, transparent);
  }
</style>
