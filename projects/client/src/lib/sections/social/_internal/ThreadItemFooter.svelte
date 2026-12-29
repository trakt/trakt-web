<script lang="ts">
  import ClockIcon from "$lib/components/icons/ClockIcon.svelte";
  import EyeIcon from "$lib/components/icons/EyeIcon.svelte";
  import { getLocale } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { ShareThreadItem } from "$lib/requests/models/ShareThreadItem";
  import { toHumanTimeSince } from "$lib/utils/formatting/date/toHumanTimeSince";
  import TargetActions from "./TargetActions.svelte";

  const { item, title }: { item: ShareThreadItem; title: string } = $props();

  const toTime = (date: Date | null) =>
    date && toHumanTimeSince(new Date(), date, getLocale());

  const sharedAgo = $derived(toTime(item.sentAt ?? item.openedAt));
  const openedAgo = $derived(toTime(item.openedAt));
</script>

<footer class="trakt-thread-item-footer">
  <span class="small secondary no-wrap">{sharedAgo ?? ""}</span>

  {#if item.direction === "received"}
    <TargetActions target={item.target} {title} />
  {:else if openedAgo}
    <span class="footer-status secondary">
      <EyeIcon />
      <span class="small">
        {openedAgo === sharedAgo
          ? m.text_share_opened()
          : m.text_share_opened_time_ago({ time: openedAgo })}
      </span>
    </span>
  {:else}
    <span class="footer-status secondary">
      <ClockIcon />
      <span class="small">{m.text_share_not_opened()}</span>
    </span>
  {/if}
</footer>

<style>
  .trakt-thread-item-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: var(--gap-xxs) var(--gap-s);

    min-height: var(--ni-40);
    margin-block-start: auto;

    .footer-status {
      display: inline-flex;
      align-items: center;
      gap: var(--ni-6);
      min-width: 0;

      :global(svg) {
        flex-shrink: 0;
        width: var(--ni-14);
        height: var(--ni-14);
      }
    }
  }
</style>
