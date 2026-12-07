<script lang="ts">
  import ClockIcon from "$lib/components/icons/ClockIcon.svelte";
  import EyeIcon from "$lib/components/icons/EyeIcon.svelte";
  import { getLocale } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { ShareThreadItem } from "$lib/requests/models/ShareThreadItem";
  import type { UserProfile } from "$lib/requests/models/UserProfile";
  import { toHumanTimeSince } from "$lib/utils/formatting/date/toHumanTimeSince";
  import UserAvatar from "$lib/sections/lists/components/UserAvatar.svelte";

  type ThreadItemFooterProps = {
    item: ShareThreadItem;
    friend: UserProfile;
  };

  const { item, friend }: ThreadItemFooterProps = $props();

  const openedAgo = $derived(
    item.openedAt == null
      ? null
      : toHumanTimeSince(new Date(), item.openedAt, getLocale()),
  );
</script>

<footer class="trakt-thread-item-footer">
  <UserAvatar user={friend} size="tiny" linked={false} />

  {#if openedAgo != null}
    <span
      class="footer-status small secondary"
      role="img"
      aria-label={m.text_share_opened_time_ago({ time: openedAgo })}
    >
      <EyeIcon />
      <span>{openedAgo}</span>
    </span>
  {:else}
    <span class="footer-status small secondary">
      <ClockIcon />
      <span>{m.text_share_not_opened()}</span>
    </span>
  {/if}
</footer>

<style>
  .trakt-thread-item-footer {
    display: flex;
    align-items: center;
    gap: var(--gap-xs);

    padding: var(--ni-6) var(--ni-14) var(--ni-6) var(--ni-8);

    border-block-start: var(--ni-1) solid
      color-mix(in srgb, var(--purple-500) 22%, transparent);
    background-color: color-mix(in srgb, var(--color-shadow) 8%, transparent);

    .footer-status {
      display: inline-flex;
      align-items: center;
      gap: var(--gap-micro);

      :global(svg) {
        width: var(--ni-14);
        height: var(--ni-14);
      }
    }
  }
</style>
