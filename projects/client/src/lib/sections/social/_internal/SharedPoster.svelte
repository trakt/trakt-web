<script lang="ts">
  import CheckIcon from "$lib/components/icons/CheckIcon.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { ShareTitle } from "$lib/requests/models/ShareTitle";
  import Senders from "./Senders.svelte";
  import ShareTargetCover from "./ShareTargetCover.svelte";
  import { toReceivedHref } from "./toReceivedHref";
  import { toShareTargetView } from "./toShareTargetView";

  const {
    title,
    isWatched = false,
  }: { title: ShareTitle; isWatched?: boolean } = $props();

  const view = $derived(toShareTargetView(title.target));
</script>

<div class="trakt-shared-poster">
  <Link
    href={toReceivedHref(view.href, title)}
    label={isWatched ? `${view.title}, ${m.tag_text_watched()}` : view.title}
    underline="none"
  >
    <div class="poster-cover">
      <ShareTargetCover {view} />
      {#if isWatched}
        <span class="poster-watched" aria-hidden="true"><CheckIcon /></span>
      {/if}
    </div>
    <p class="bold ellipsis">{view.title}</p>
  </Link>
  <Senders senders={title.receivedFrom} />
</div>

<style>
  .trakt-shared-poster {
    --share-cover-width: 100%;
    --share-cover-radius: var(--border-radius-m);
    --share-cover-background: var(--color-card-background);

    display: flex;
    flex-direction: column;
    gap: var(--gap-xxs);
    min-width: 0;

    .poster-cover {
      position: relative;
      margin-block-end: var(--ni-8);

      border-radius: var(--border-radius-m);
      box-shadow: var(--shadow-base);
    }

    .poster-watched {
      position: absolute;
      inset-block-end: var(--ni-8);
      inset-inline-end: var(--ni-8);

      display: flex;
      padding: var(--ni-6);
      border-radius: 50%;

      background-color: color-mix(in srgb, var(--shade-940) 82%, transparent);

      :global(svg) {
        width: var(--ni-14);
        height: var(--ni-14);
        color: var(--shade-10);
      }
    }
  }
</style>
