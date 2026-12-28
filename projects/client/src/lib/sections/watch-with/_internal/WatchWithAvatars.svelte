<script lang="ts">
  import UserAvatar from "$lib/sections/lists/components/UserAvatar.svelte";
  import type { WatchWithAvatarsProps } from "./WatchWithAvatarsProps.ts";

  const {
    users,
    size = "normal",
    openSeats = 0,
  }: WatchWithAvatarsProps = $props();
</script>

<div class="trakt-watch-with-avatars" data-size={size} aria-hidden="true">
  {#each users as user (user.username)}
    <span class="avatar-seat"><UserAvatar {user} linked={false} /></span>
  {/each}
  {#each { length: openSeats }, index (index)}
    <span class="avatar-seat is-open"></span>
  {/each}
</div>

<style>
  .trakt-watch-with-avatars {
    --seat-size: var(--ni-44);
    --seat-overlap: var(--ni-12);
    --user-avatar-border: var(--border-thickness-xs) solid
      var(--color-background);

    display: flex;
    flex-shrink: 0;

    &[data-size="large"] {
      --seat-size: var(--ni-72);
      --seat-overlap: var(--ni-16);
    }

    .avatar-seat {
      position: relative;

      width: var(--seat-size);
      height: var(--seat-size);
      box-sizing: border-box;
      border-radius: 50%;

      :global(.trakt-user-avatar) {
        width: 100%;
        height: 100%;
      }
    }

    .avatar-seat + .avatar-seat {
      margin-inline-start: calc(-1 * var(--seat-overlap));
    }

    .avatar-seat.is-open {
      margin-inline-start: var(--gap-xs);
      border: var(--border-thickness-xs) dashed var(--color-border);
    }
  }
</style>
