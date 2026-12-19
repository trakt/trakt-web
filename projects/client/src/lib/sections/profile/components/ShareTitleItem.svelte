<script lang="ts">
  import AvatarStack from "$lib/components/avatar-stack/AvatarStack.svelte";
  import CardCover from "$lib/components/card/CardCover.svelte";
  import CardFooter from "$lib/components/card/CardFooter.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import PortraitCard from "$lib/components/media/card/PortraitCard.svelte";
  import StemTag from "$lib/components/tags/StemTag.svelte";
  import { getLocale } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { ShareTitle } from "$lib/requests/models/ShareTitle";
  import { toShareTargetView } from "$lib/sections/social/toShareTargetView";
  import { MEDIA_POSTER_PLACEHOLDER } from "$lib/utils/assets";
  import { toDisplayableName } from "$lib/utils/profile/toDisplayableName";
  import { toHumanTimeSince } from "$lib/utils/formatting/date/toHumanTimeSince";
  import { toShareUrl } from "$lib/utils/url/toShareUrl";

  const MAX_AVATARS = 2;

  const { title }: { title: ShareTitle } = $props();

  const view = $derived(toShareTargetView(title.target));
  const href = $derived(
    title.shareCode
      ? toShareUrl({ url: view.href, shareCode: title.shareCode })
      : view.href,
  );
  const avatars = $derived(
    title.receivedFrom
      .slice(0, MAX_AVATARS)
      .map((user) => ({ key: user.key, user })),
  );
  const sender = $derived(title.receivedFrom.at(0));
  const extraCount = $derived(title.receivedFrom.length - 1);
  const sharedAgo = $derived(
    toHumanTimeSince(new Date(), title.lastSharedAt, getLocale()),
  );
</script>

{#snippet senderTag()}
  <div class="share-sender-tag">
    <StemTag>
      <span class="sender-avatars">
        <AvatarStack {avatars} size="small" linked={false} />
      </span>
      <p class="bold ellipsis">
        {sender ? toDisplayableName(sender) : ""}
      </p>
      {#if extraCount > 0}
        <p class="bold no-wrap">+{extraCount}</p>
      {/if}
    </StemTag>
  </div>
{/snippet}

{#snippet newTag()}
  <div class="share-new-tag">
    <StemTag text={m.tag_text_new()} />
  </div>
{/snippet}

<PortraitCard>
  <Link focusable={false} {href}>
    <CardCover
      title={view.title}
      src={view.image ?? MEDIA_POSTER_PLACEHOLDER}
      fallback={MEDIA_POSTER_PLACEHOLDER}
      alt={view.title}
      badge={title.unreadCount > 0 ? newTag : undefined}
      tag={sender ? senderTag : undefined}
    />
  </Link>

  <CardFooter>
    <p class="trakt-card-title ellipsis">{view.title}</p>
    <p class="trakt-card-subtitle ellipsis">{sharedAgo}</p>
  </CardFooter>
</PortraitCard>

<style>
  .share-new-tag {
    --color-background-stem-tag: var(--color-background-purple);
    --color-foreground-stem-tag: var(--color-foreground-purple);
  }

  .share-sender-tag {
    --color-background-stem-tag: var(--color-background-cover-tag);
    --shadow-stem-tag: var(--shadow-cover-tag);

    --sender-tag-inset: calc(var(--ni-2) + var(--ni-1));

    min-width: 0;

    :global(.trakt-stem-tag .trakt-tag) {
      height: auto;
      padding-block: var(--sender-tag-inset);
      padding-inline-start: var(--sender-tag-inset);
      padding-inline-end: var(--ni-10);
      gap: var(--gap-xs);
    }

    :global(.trakt-stem-tag .trakt-tag p) {
      font-size: var(--ni-12);
    }

    .sender-avatars {
      display: inline-flex;
    }
  }
</style>
