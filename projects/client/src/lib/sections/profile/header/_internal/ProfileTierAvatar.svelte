<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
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
    liveTone = null,
    badge,
  }: {
    name: string;
    avatar: UserProfile["avatar"];
    isEditable: boolean;
    isFaceted?: boolean;
    // The member whose tier ring frames the face, while tier rings are on;
    // otherwise the header draws its own ring.
    member?: TieredUser | null;
    // Set while the member is watching something right now: the ring turns
    // the live colour, haloed, with a LIVE tag on its bottom edge.
    liveTone?: "green" | "purple" | null;
    badge?: Snippet;
  } = $props();

  const ringMember = $derived(liveTone ? null : member);
</script>

<!-- The ring is drawn here, a hairline of space off the photo, so
     ProfileImage's own stroke and glow are switched off (border 0, no VIP). -->
<div
  class="trakt-profile-tier-avatar"
  data-has-ring={ringMember != null}
  data-live-tone={liveTone}
>
  {#if liveTone}
    <span class="tier-avatar-halo" aria-hidden="true"></span>
  {/if}
  {#if ringMember == null}
    <span
      class="tier-avatar-ring"
      class:is-faceted={isFaceted && !liveTone}
      aria-hidden="true"
    ></span>
  {/if}
  <span class="tier-avatar-photo">
    <ProfileImage
      {name}
      src={avatar.url}
      {isEditable}
      member={ringMember}
      ringMotion="live"
      --image-size="var(--tier-avatar-photo-size)"
      --border-width="0px"
      {badge}
    />
  </span>
  {#if liveTone}
    <span class="tier-avatar-live-tag">{m.tag_text_live()}</span>
  {/if}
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

  // Live: the ring takes the live colour at 3px with a soft halo, steady
  // rather than pulsing; the LIVE tag sits on its bottom edge.
  .trakt-profile-tier-avatar[data-live-tone] {
    --tier-avatar-live: var(--color-watching-live);
    --tier-avatar-live-ink: var(--color-watching-chip-text);
    --tier-avatar-ring-width: var(--ni-3);
    --tier-ring: var(--tier-avatar-live);
    --tier-avatar-live-tag-size: var(--ni-12);

    @include for-tablet-sm-and-below {
      --tier-avatar-live-tag-size: var(--ni-10);
    }
  }

  .trakt-profile-tier-avatar[data-live-tone="purple"] {
    --tier-avatar-live: var(--color-background-purple);
    --tier-avatar-live-ink: var(--color-tint-foreground-purple);
  }

  .tier-avatar-halo {
    position: absolute;
    inset: 0;

    border-radius: 50%;
    box-shadow: 0 0 0 calc(var(--ni-4) * 2)
      color-mix(in srgb, var(--tier-avatar-live) 18%, transparent);
  }

  .tier-avatar-live-tag {
    position: absolute;
    z-index: 1;
    inset-block-start: calc(100% - var(--ni-4) - var(--ni-3));
    inset-inline-start: 50%;
    translate: calc(var(--rtl-sign, 1) * -50%) 0;

    padding-block: var(--ni-2);
    padding-inline: calc(var(--ni-4) + var(--ni-3));
    border-radius: var(--border-radius-pill);
    background-color: color-mix(
      in srgb,
      var(--tier-avatar-live) 14%,
      var(--color-background)
    );
    box-shadow: 0 0 0 var(--ni-3) var(--color-background);

    font-size: var(--tier-avatar-live-tag-size);
    font-weight: 800;
    line-height: 1;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--tier-avatar-live-ink);
    white-space: nowrap;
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
