<script lang="ts">
  import * as m from "$lib/features/i18n/messages.ts";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import type { UserProfile } from "$lib/requests/models/UserProfile.ts";
  import ProfileTierTag from "./ProfileTierTag.svelte";
  import type { ProfileTier } from "./toProfileTier.ts";

  const {
    name,
    avatar,
    tier,
  }: {
    name: string;
    avatar: UserProfile["avatar"];
    tier: ProfileTier | null;
  } = $props();
</script>

<div class="trakt-profile-header-dock">
  <span class="dock-avatar" aria-hidden="true">
    <span class="dock-avatar-ring"></span>
    <CrossOriginImage
      src={avatar.url}
      alt=""
      loading="eager"
    />
  </span>
  <span class="dock-name">{name}</span>
  {#if tier}
    <span class="dock-tier">
      <ProfileTierTag label={tier.label} />
      {#if tier.sinceYear}
        <span class="dock-since">
          {m.text_profile_vip_since({ year: tier.sinceYear })}
        </span>
      {/if}
    </span>
  {/if}
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-profile-header-dock {
    --font-size-dock-name: var(--ni-18);

    min-inline-size: 0;
    max-inline-size: var(--ni-480);

    display: flex;
    align-items: center;
    gap: var(--ni-10);
  }

  .dock-avatar {
    position: relative;
    flex: none;

    inline-size: var(--ni-36);
    block-size: var(--ni-36);
    margin-inline-end: var(--ni-4);

    border-radius: 50%;

    :global(img) {
      display: block;
      inline-size: 100%;
      block-size: 100%;
      border-radius: 50%;
      object-fit: cover;
    }
  }

  .dock-avatar-ring {
    position: absolute;
    inset: calc(-1 * var(--ni-4));

    padding: calc(var(--ni-1) * 1.5);
    border-radius: 50%;
    background: var(--tier-ring);

    mask:
      linear-gradient(#000 0 0) content-box,
      linear-gradient(#000 0 0);
    mask-composite: exclude;
  }

  .dock-name {
    min-inline-size: 0;

    font-size: var(--font-size-dock-name);
    font-weight: 800;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .dock-tier {
    flex: none;

    display: flex;
    align-items: center;
    gap: var(--ni-12);
    margin-inline-start: var(--ni-6);
  }

  .dock-since {
    @include label;
    white-space: nowrap;
    color: var(--tier-kicker);
  }
</style>
