<script lang="ts">
  import type { UserProfile } from "$lib/requests/models/UserProfile.ts";
  import UserAvatar from "$lib/sections/lists/components/UserAvatar.svelte";

  const { user }: { user: UserProfile } = $props();
</script>

<span class="trakt-shared-by-avatar">
  <UserAvatar {user} size="small" />
</span>

<style lang="scss">
  .trakt-shared-by-avatar {
    display: inline-flex;
    width: var(--ni-32);
    height: var(--ni-32);

    :global(.trakt-user-avatar) {
      width: 100%;
      height: 100%;
    }
  }
</style>
