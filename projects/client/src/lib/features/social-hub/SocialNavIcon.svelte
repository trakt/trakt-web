<script lang="ts">
  import FriendsIcon from "$lib/components/icons/FriendsIcon.svelte";
  import UnreadShareBadge from "./UnreadShareBadge.svelte";
</script>

<span class="trakt-social-nav-icon">
  <FriendsIcon />
  <UnreadShareBadge />
</span>

<style>
  .trakt-social-nav-icon {
    position: relative;
    display: flex;
  }
</style>
