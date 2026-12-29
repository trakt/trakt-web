<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import { useUser } from "$lib/features/auth/stores/useUser.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { ShareThreadItem } from "$lib/requests/models/ShareThreadItem";
  import type { UserProfile } from "$lib/requests/models/UserProfile";
  import { toDisplayableName } from "$lib/utils/profile/toDisplayableName";
  import { toShareUrl } from "$lib/utils/url/toShareUrl";
  import ShareTargetCover from "./ShareTargetCover.svelte";
  import ThreadItemFooter from "./ThreadItemFooter.svelte";
  import ThreadItemNote from "./ThreadItemNote.svelte";
  import ThreadItemOpinion from "./ThreadItemOpinion.svelte";
  import { toKindLine } from "./toKindLine";
  import { toShareTargetView } from "./toShareTargetView";

  type ThreadItemCardProps = {
    item: ShareThreadItem;
    friend: UserProfile;
  };

  const { item, friend }: ThreadItemCardProps = $props();

  const { user } = useUser();

  const view = $derived(toShareTargetView(item.target));
  const isReceived = $derived(item.direction === "received");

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
</script>

<article class="trakt-thread-item-card" data-direction={item.direction}>
  <span class="card-sender">{sender}</span>

  <div class="card-cover" aria-hidden="true">
    <Link {href} underline="none" focusable={false}>
      <ShareTargetCover {view} />
    </Link>
  </div>

  <div class="card-body">
    <Link {href} label={view.title} underline="none">
      <h4 class="card-title bold">{view.title}</h4>
    </Link>
    <p class="small secondary">{toKindLine(view)}</p>
    <ThreadItemOpinion
      opinion={item.opinion}
      sharer={isReceived ? friend : $user}
    />
    <ThreadItemNote opinion={item.opinion} />
    <ThreadItemFooter {item} title={view.title} />
  </div>
</article>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-thread-item-card {
    --share-cover-width: var(--ni-88);

    display: flex;
    gap: var(--ni-14);

    width: min(88%, 27rem);
    min-width: 0;
    padding: var(--ni-12);
    box-sizing: border-box;

    border-radius: var(--border-radius-l);
    background-color: var(--color-card-background);
    box-shadow: var(--shadow-base);

    &[data-direction="received"] {
      align-self: flex-start;
    }

    &[data-direction="sent"] {
      align-self: flex-end;
      background-color: color-mix(
        in srgb,
        var(--purple-500) 14%,
        var(--color-card-background)
      );
    }

    .card-sender {
      @include visually-hidden;
    }

    .card-cover {
      display: flex;
      flex-shrink: 0;
      align-self: flex-start;
    }

    .card-body {
      display: flex;
      flex-direction: column;
      gap: var(--gap-xxs);
      flex: 1;
      min-width: 0;
      padding-block-start: var(--ni-2);
    }

    .card-title {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      line-clamp: 2;
      overflow: hidden;

      line-height: 1.2;
      overflow-wrap: anywhere;
    }
  }
</style>
