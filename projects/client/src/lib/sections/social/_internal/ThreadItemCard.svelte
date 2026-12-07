<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import ListIcon from "$lib/components/icons/mobile/ListIcon.svelte";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import { languageTag } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { ShareThreadItem } from "$lib/requests/models/ShareThreadItem";
  import type { UserProfile } from "$lib/requests/models/UserProfile";
  import { MEDIA_POSTER_PLACEHOLDER } from "$lib/utils/assets";
  import { toHumanShortDate } from "$lib/utils/formatting/date/toHumanShortDate";
  import { toDisplayableName } from "$lib/utils/profile/toDisplayableName";
  import { toShareUrl } from "$lib/utils/url/toShareUrl";
  import ThreadItemFooter from "./ThreadItemFooter.svelte";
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

  const meta = $derived(
    item.sentAt == null
      ? sender
      : `${sender} · ${toHumanShortDate(item.sentAt, languageTag())}`,
  );
</script>

<div class="trakt-thread-item-card" data-direction={item.direction}>
  <p class="card-meta small secondary">
    <span>{meta}</span>
    {#if isNew}
      <span class="new-tag bold">{m.tag_text_new()}</span>
    {/if}
  </p>

  <article class="card-surface">
    {#if isNew}
      <span class="unread-dot" aria-hidden="true"></span>
    {/if}

    <Link {href} label={view.title} underline="none">
      <div class="card-main">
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
        </div>
      </div>
    </Link>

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

    max-width: min(84%, var(--ni-440));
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

    .new-tag {
      padding: var(--ni-2) var(--ni-8);
      border-radius: var(--border-radius-l);

      background-color: var(--color-background-purple);
      color: var(--color-foreground-purple);
    }

    .card-surface {
      position: relative;
      max-width: 100%;
      overflow: hidden;

      border-radius: var(--border-radius-l);
      background-color: var(--color-card-background);
      transition: box-shadow var(--transition-increment) ease-in-out;

      .card-main {
        display: flex;
        align-items: center;
        gap: var(--gap-s);

        padding: var(--ni-8) var(--ni-14) var(--ni-8) var(--ni-8);
      }

      .card-cover {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;

        width: var(--ni-48);
        aspect-ratio: 2 / 3;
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
        min-width: 0;

        .tag {
          text-transform: uppercase;
        }
      }

      .unread-dot {
        position: absolute;
        inset-block-start: var(--ni-6);
        inset-inline-start: var(--ni-6);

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
