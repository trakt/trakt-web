<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import { getLocale } from "$lib/features/i18n/index.ts";
  import type { ShareTitle } from "$lib/requests/models/ShareTitle";
  import { toHumanTimeSince } from "$lib/utils/formatting/date/toHumanTimeSince";
  import Senders from "./Senders.svelte";
  import ShareTargetCover from "./ShareTargetCover.svelte";
  import TargetActions from "./TargetActions.svelte";
  import { toKindLine } from "./toKindLine";
  import { toReceivedHref } from "./toReceivedHref";
  import { toShareTargetView } from "./toShareTargetView";

  const { title }: { title: ShareTitle } = $props();

  const view = $derived(toShareTargetView(title.target));
  const href = $derived(toReceivedHref(view.href, title));
</script>

<article class="trakt-fresh-title-card">
  <div class="card-cover" aria-hidden="true">
    <Link {href} underline="none" focusable={false}>
      <ShareTargetCover {view} />
    </Link>
  </div>

  <div class="card-body">
    <Link {href} label={view.title} underline="none">
      <h3 class="card-title bold">{view.title}</h3>
    </Link>
    <p class="small secondary">{toKindLine(view)}</p>
    <Senders senders={title.receivedFrom} />

    <div class="card-footer">
      <span class="small secondary no-wrap">
        {toHumanTimeSince(new Date(), title.lastSharedAt, getLocale())}
      </span>
      <TargetActions target={title.target} title={view.title} />
    </div>
  </div>
</article>

<style>
  .trakt-fresh-title-card {
    --share-cover-width: var(--ni-88);

    display: flex;
    gap: var(--ni-14);

    height: 100%;
    padding: var(--ni-12);
    box-sizing: border-box;

    border-radius: var(--border-radius-l);
    background-color: var(--color-card-background);
    box-shadow: var(--shadow-base);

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

    .card-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--gap-s);

      min-height: var(--ni-40);
      margin-block-start: auto;
    }
  }
</style>
