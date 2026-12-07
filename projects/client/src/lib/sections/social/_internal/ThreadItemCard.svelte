<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import ClockIcon from "$lib/components/icons/ClockIcon.svelte";
  import EyeIcon from "$lib/components/icons/EyeIcon.svelte";
  import ListIcon from "$lib/components/icons/mobile/ListIcon.svelte";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import { getLocale, languageTag } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { ShareThreadItem } from "$lib/requests/models/ShareThreadItem";
  import type { UserProfile } from "$lib/requests/models/UserProfile";
  import { MEDIA_POSTER_PLACEHOLDER } from "$lib/utils/assets";
  import { toHumanShortDate } from "$lib/utils/formatting/date/toHumanShortDate";
  import { toHumanTimeAgo } from "$lib/utils/formatting/date/toHumanTimeAgo";
  import { toDisplayableName } from "$lib/utils/profile/toDisplayableName";
  import { toShareUrl } from "$lib/utils/url/toShareUrl";
  import { toShareTargetView } from "./toShareTargetView";

  type ThreadItemCardProps = {
    item: ShareThreadItem;
    friend: UserProfile;
  };

  const { item, friend }: ThreadItemCardProps = $props();

  const view = $derived(toShareTargetView(item.target));
  const isReceived = $derived(item.direction === "received");
  const isNew = $derived(isReceived && item.openedAt == null);

  const href = $derived(
    isReceived && item.shareCode
      ? toShareUrl({ url: view.href, shareCode: item.shareCode })
      : view.href,
  );

  const sender = $derived(
    isReceived
      ? m.text_share_sent_by_friend({ name: toDisplayableName(friend) })
      : m.text_share_sent_by_you(),
  );

  const sentDate = $derived(
    item.sentAt == null ? null : toHumanShortDate(item.sentAt, languageTag()),
  );
</script>

<Link {href} label={view.title} underline="none">
  <article class="trakt-thread-item-card" class:is-unread={isNew}>
    {#if isNew}
      <span class="unread-dot" aria-hidden="true"></span>
    {/if}

    <div class="card-cover" data-kind={view.kind}>
      {#if view.image}
        <CrossOriginImage
          src={view.image}
          alt=""
          fallback={MEDIA_POSTER_PLACEHOLDER}
        />
      {:else}
        <ListIcon />
      {/if}
    </div>

    <div class="card-body">
      <span class="tag secondary">{view.tag}</span>
      <h4 class="bold ellipsis">{view.title}</h4>
      {#if view.subtitle}
        <p class="small secondary ellipsis">{view.subtitle}</p>
      {/if}

      <p class="card-meta small secondary">
        <span>{sender}</span>
        {#if sentDate}
          <span>{sentDate}</span>
        {/if}
      </p>
    </div>

    <div class="card-status small bold">
      {#if isNew}
        <span class="status-chip" data-status="new">{m.tag_text_new()}</span>
      {:else if !isReceived && item.openedAt == null}
        <span class="status-chip" data-status="pending">
          <ClockIcon />
          {m.text_share_not_opened()}
        </span>
      {:else if !isReceived && item.openedAt != null}
        <span class="status-chip" data-status="opened">
          <EyeIcon />
          {m.text_share_opened_time_ago({
            time: toHumanTimeAgo(new Date(), item.openedAt, getLocale()),
          })}
        </span>
      {/if}
    </div>
  </article>
</Link>

<style>
  .trakt-thread-item-card {
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--gap-m);

    min-height: var(--ni-120);
    padding: var(--ni-12);
    box-sizing: border-box;

    border-radius: var(--border-radius-l);
    background-color: var(--color-card-background);
    transition: box-shadow var(--transition-increment) ease-in-out;

    .card-cover {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;

      width: var(--ni-64);
      height: var(--ni-96);
      overflow: hidden;
      border-radius: var(--border-radius-s);

      background-color: var(--color-background);

      :global(img) {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      :global(svg) {
        width: var(--ni-24);
        height: var(--ni-24);
      }
    }

    .card-body {
      display: flex;
      flex-direction: column;
      gap: var(--gap-micro);
      flex: 1;
      min-width: 0;

      .tag {
        text-transform: uppercase;
      }
    }

    .card-meta {
      display: flex;
      flex-wrap: wrap;
      column-gap: var(--gap-s);
    }

    .card-status {
      flex-shrink: 0;
    }

    .status-chip {
      display: inline-flex;
      align-items: center;
      gap: var(--gap-micro);

      padding: var(--ni-4) var(--ni-8);
      border-radius: var(--border-radius-l);

      background-color: var(--color-background);
      color: var(--color-text-secondary);

      :global(svg) {
        width: var(--ni-14);
        height: var(--ni-14);
      }

      &[data-status="new"] {
        background-color: var(--color-background-purple);
        color: var(--color-foreground-purple);
      }
    }

    .unread-dot {
      position: absolute;
      inset-block-start: var(--ni-10);
      inset-inline-start: var(--ni-10);

      width: var(--ni-8);
      height: var(--ni-8);
      border-radius: 50%;

      background-color: var(--color-background-purple);
    }

    @media (hover: hover) {
      &:hover {
        box-shadow: var(--shadow-floating);
      }
    }
  }
</style>
