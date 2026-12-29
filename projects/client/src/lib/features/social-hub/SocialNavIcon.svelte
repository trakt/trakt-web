<script lang="ts">
  import CountBadge from "$lib/components/badge/CountBadge.svelte";
  import FriendsIcon from "$lib/components/icons/FriendsIcon.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { useUnreadShareCount } from "./useUnreadShareCount";

  const { count } = useUnreadShareCount();
</script>

<span class="trakt-social-nav-icon">
  <FriendsIcon />

  {#if $count > 0}
    <span class="social-nav-badge">
      <CountBadge count={$count} label={m.label_share_new_count()} />
    </span>
  {/if}
</span>

<style>
  .trakt-social-nav-icon {
    position: relative;
    display: flex;

    .social-nav-badge {
      position: absolute;
      inset-block-start: calc(-1 * var(--ni-8));
      inset-inline-start: calc(100% - var(--ni-6));

      pointer-events: none;
    }
  }
</style>
