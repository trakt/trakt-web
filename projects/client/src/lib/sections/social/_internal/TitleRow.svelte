<script lang="ts">
  import CountBadge from "$lib/components/badge/CountBadge.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import { getLocale } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { ShareTitle } from "$lib/requests/models/ShareTitle";
  import UserAvatar from "$lib/sections/lists/components/UserAvatar.svelte";
  import { dedupe } from "$lib/utils/array/dedupe";
  import { toHumanTimeSince } from "$lib/utils/formatting/date/toHumanTimeSince";
  import { toShareUrl } from "$lib/utils/url/toShareUrl";
  import ShareTargetCover from "./ShareTargetCover.svelte";
  import { toShareTargetView } from "./toShareTargetView";
  import { toShareTitleLine } from "./toShareTitleLine";

  const MAX_AVATARS = 4;

  const { title }: { title: ShareTitle } = $props();

  const view = $derived(toShareTargetView(title.target));

  const href = $derived(
    title.shareCode
      ? toShareUrl({ url: view.href, shareCode: title.shareCode })
      : view.href,
  );

  const friends = $derived(
    dedupe(({ id }) => id, [...title.receivedFrom, ...title.sentTo]).slice(
      0,
      MAX_AVATARS,
    ),
  );
  const isPart = $derived(view.kind === "season" || view.kind === "episode");
  const kind = $derived(
    view.subtitle
      ? isPart
        ? view.subtitle
        : `${view.tag} · ${view.subtitle}`
      : view.tag,
  );
  const line = $derived(toShareTitleLine(title));
  const sharedAgo = $derived(
    toHumanTimeSince(new Date(), title.lastSharedAt, getLocale()),
  );
</script>

<Link {href} label={view.title} underline="none">
  <div class="trakt-title-row" class:has-unread={title.unreadCount > 0}>
    <ShareTargetCover {view} />

    <div class="title-text">
      <p class="tag secondary ellipsis">{kind}</p>
      <p class="bold ellipsis">{view.title}</p>

      <div class="title-friends">
        <div class="title-avatars">
          {#each friends as friend (friend.id)}
            <UserAvatar user={friend} size="tiny" linked={false} />
          {/each}
        </div>
        {#if line}
          <p class="small secondary ellipsis">{line}</p>
        {/if}
      </div>
    </div>

    <div class="title-meta">
      <span class="small secondary no-wrap">{sharedAgo}</span>
      {#if title.unreadCount > 0}
        <CountBadge
          count={title.unreadCount}
          label={m.label_share_new_count()}
        />
      {/if}
    </div>
  </div>
</Link>

<style>
  .trakt-title-row {
    --share-cover-width: var(--ni-44);

    display: flex;
    align-items: center;
    gap: var(--gap-s);

    padding: var(--ni-8) var(--ni-12);
    box-sizing: border-box;

    border-radius: var(--border-radius-l);
    transition: background-color var(--transition-increment) ease-in-out;

    .title-text {
      display: flex;
      flex-direction: column;
      gap: var(--gap-micro);
      flex: 1;
      min-width: 0;

      .tag {
        text-transform: uppercase;
      }
    }

    .title-friends {
      display: flex;
      align-items: center;
      gap: var(--gap-xs);
      min-width: 0;
    }

    .title-avatars {
      display: flex;
      flex-shrink: 0;

      :global(.trakt-user-avatar + .trakt-user-avatar) {
        margin-inline-start: calc(-1 * var(--ni-4));
      }
    }

    .title-meta {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: var(--gap-xxs);
      flex-shrink: 0;
    }

    @media (hover: hover) {
      &:hover {
        background-color: var(--color-card-background);
      }
    }
  }
</style>
