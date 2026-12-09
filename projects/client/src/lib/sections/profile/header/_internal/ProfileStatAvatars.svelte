<script lang="ts">
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import UserTierRing from "$lib/features/vip-veteran/UserTierRing.svelte";
  import type { ProfileStatAvatar } from "./ProfileStatAvatar.ts";

  const { avatars }: { avatars: ReadonlyArray<ProfileStatAvatar> } = $props();
</script>

<!-- Decoration beside a count the row already states, so it stays hidden
     from assistive tech. -->
<span class="trakt-profile-stat-avatars" aria-hidden="true">
  {#each avatars as avatar (avatar.key)}
    <span class="stat-avatar" title={avatar.name}>
      <UserTierRing member={avatar.member}>
        <CrossOriginImage src={avatar.src} alt="" />
      </UserTierRing>
    </span>
  {/each}
</span>

<style lang="scss">
  .trakt-profile-stat-avatars {
    --stat-avatar-size: var(--ni-18);
    --stat-avatar-overlap: calc(-1 * var(--ni-6));

    display: inline-flex;
    align-items: center;
  }

  .stat-avatar {
    flex: none;

    inline-size: var(--stat-avatar-size);
    block-size: var(--stat-avatar-size);

    border-radius: 50%;
    overflow: hidden;

    // A ring in the page colour keeps the overlapping faces apart.
    box-shadow: 0 0 0 var(--ni-2) var(--color-background);
    background: color-mix(in srgb, var(--color-foreground) 12%, transparent);

    & + & {
      margin-inline-start: var(--stat-avatar-overlap);
    }

    :global(img) {
      display: block;
      inline-size: 100%;
      block-size: 100%;
      object-fit: cover;
    }
  }
</style>
