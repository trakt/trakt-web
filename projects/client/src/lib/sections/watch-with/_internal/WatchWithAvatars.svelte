<script lang="ts">
  import UserAvatar from "$lib/sections/lists/components/UserAvatar.svelte";
  import type { ComponentProps } from "svelte";

  const {
    users,
  }: { users: ReadonlyArray<ComponentProps<typeof UserAvatar>["user"]> } =
    $props();
</script>

<div class="trakt-watch-with-avatars" aria-hidden="true">
  {#each users as user (user.username)}
    <UserAvatar {user} linked={false} />
  {/each}
</div>

<style>
  .trakt-watch-with-avatars {
    --user-avatar-border: var(--border-thickness-xs) solid
      var(--color-background);

    display: flex;
    height: var(--ni-44);

    :global(.trakt-user-avatar + .trakt-user-avatar) {
      margin-inline-start: calc(-1 * var(--ni-12));
    }
  }
</style>
