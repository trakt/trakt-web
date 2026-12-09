<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import { useUser } from "$lib/features/auth/stores/useUser.ts";
  import { languageTag } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { ShareThreadItem } from "$lib/requests/models/ShareThreadItem";
  import type { UserProfile } from "$lib/requests/models/UserProfile";
  import UserAvatar from "$lib/sections/lists/components/UserAvatar.svelte";
  import { toHumanShortDate } from "$lib/utils/formatting/date/toHumanShortDate";
  import { toDisplayableName } from "$lib/utils/profile/toDisplayableName";
  import { toShareUrl } from "$lib/utils/url/toShareUrl";
  import ShareTargetCover from "./ShareTargetCover.svelte";
  import ThreadItemFooter from "./ThreadItemFooter.svelte";
  import ThreadItemNote from "./ThreadItemNote.svelte";
  import ThreadItemOpinion from "./ThreadItemOpinion.svelte";
  import { toShareTargetView } from "$lib/sections/social/toShareTargetView";

  type ThreadItemCardProps = {
    item: ShareThreadItem;
    friend: UserProfile;
  };

  const { item, friend }: ThreadItemCardProps = $props();

  const { user } = useUser();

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

  const date = $derived(item.sentAt ?? item.openedAt);
</script>

<div class="trakt-thread-item-card" data-direction={item.direction}>
  <p class="card-meta small secondary">
    <UserAvatar user={isReceived ? friend : $user} size="tiny" linked={false} />
    <span class="visually-hidden">{sender}</span>
    {#if date != null}
      <span>{toHumanShortDate(date, languageTag())}</span>
    {/if}
    {#if isNew}
      <span class="new-tag bold">{m.tag_text_new()}</span>
    {/if}
  </p>

  <article class="card-surface">
    {#if isNew}
      <span class="unread-dot" aria-hidden="true"></span>
    {/if}

    <div class="card-main">
      <div class="card-cover" aria-hidden="true">
        <Link {href} underline="none" focusable={false}>
          <ShareTargetCover {view} />
        </Link>
      </div>

      <div class="card-body">
        <Link {href} label={view.title} underline="none">
          <div class="card-title">
            <span class="tag secondary">{view.tag}</span>
            <h4 class="bold ellipsis">{view.title}</h4>
            {#if view.subtitle}
              <p class="small secondary ellipsis">{view.subtitle}</p>
            {/if}
          </div>
        </Link>

        <ThreadItemNote opinion={item.opinion} />
      </div>

      <ThreadItemOpinion opinion={item.opinion} />
    </div>

    {#if !isReceived}
      <ThreadItemFooter {item} {friend} />
    {/if}
  </article>
</div>

<style>
  .trakt-thread-item-card {
    display: flex;
    flex-direction: column;
    gap: var(--gap-micro);

    width: min(84%, var(--ni-440));
    min-width: 0;

    &[data-direction="received"] {
      align-self: flex-start;
    }

    &[data-direction="sent"] {
      align-self: flex-end;
      align-items: flex-end;

      .card-surface {
        background-color: color-mix(
          in srgb,
          var(--purple-500) 22%,
          var(--color-card-background)
        );
      }
    }

    .card-meta {
      display: flex;
      align-items: center;
      gap: var(--gap-xs);
      padding-inline: var(--ni-6);
    }

    .visually-hidden {
      position: absolute;
      width: var(--ni-1);
      height: var(--ni-1);
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }

    .new-tag {
      padding: var(--ni-2) var(--ni-8);
      border-radius: var(--border-radius-l);

      background-color: var(--color-background-purple);
      color: var(--color-foreground-purple);
    }

    .card-surface {
      position: relative;
      width: 100%;
      overflow: hidden;

      border-radius: var(--border-radius-l);
      background-color: var(--color-card-background);
      box-shadow: var(--shadow-base);
      transition: box-shadow var(--transition-increment) ease-in-out;

      .card-main {
        display: flex;
        align-items: center;
        gap: var(--gap-m);

        padding: var(--gap-m);
      }

      .card-cover {
        display: flex;
        flex-shrink: 0;
      }

      .card-body {
        display: flex;
        flex-direction: column;
        gap: var(--gap-s);
        flex: 1;
        min-width: 0;
      }

      .card-title {
        display: flex;
        flex-direction: column;
        gap: var(--gap-micro);

        .tag {
          text-transform: uppercase;
        }
      }

      .unread-dot {
        position: absolute;
        inset-block-start: var(--gap-xs);
        inset-inline-start: var(--gap-xs);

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
  }
</style>
