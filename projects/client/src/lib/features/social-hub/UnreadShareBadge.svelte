<script lang="ts">
  import CountBadge from "$lib/components/badge/CountBadge.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { useUnreadShareCount } from "./useUnreadShareCount";

  const { count } = useUnreadShareCount();
</script>

{#if $count > 0}
  <span class="trakt-unread-share-badge">
    <CountBadge count={$count} label={m.label_share_new_count()} />
  </span>
{/if}

<style>
  .trakt-unread-share-badge {
    position: absolute;
    inset-block-start: calc(-1 * var(--ni-4));
    inset-inline-end: calc(-1 * var(--ni-6));

    pointer-events: none;
  }
</style>
