<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import IndicatorTags from "$lib/components/tags/IndicatorTags.svelte";
  import WatchedTag from "$lib/components/media/tags/WatchedTag.svelte";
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

  const subtitle = $derived(
    item.target.type === "episode"
      ? m.episode_footer_season_episode({
          seasonNumber: item.target.season,
          episodeNumber: item.target.number,
        })
      : view.subtitle,
  );
  const tagLine = $derived(
    [view.tag, subtitle].filter(Boolean).join(" · "),
  );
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
    <div class="card-main">
      <div class="card-cover">
        <div aria-hidden="true">
          <Link {href} underline="none" focusable={false}>
            <ShareTargetCover {view} />
          </Link>
        </div>
        {#if item.opinion?.watched}
          <IndicatorTags>
            <span role="img" aria-label={m.tag_text_watched()}>
              <WatchedTag variant="full" />
            </span>
          </IndicatorTags>
        {/if}
      </div>

      <div class="card-body">
        <div class="card-top">
          <span class="tag secondary bold ellipsis">{tagLine}</span>
          <ThreadItemOpinion opinion={item.opinion} />
        </div>

        <h4 class="bold ellipsis">
          <Link {href} color="quiet">{view.title}</Link>
        </h4>

        <ThreadItemNote opinion={item.opinion} />
      </div>
    </div>

    {#if !isReceived}
      <ThreadItemFooter {item} {friend} />
    {/if}
  </article>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-thread-item-card {
    --share-cover-width: var(--ni-64);

    display: flex;
    flex-direction: column;
    gap: var(--gap-micro);

    width: min(84%, var(--ni-480));
    min-width: 0;

    @include for-mobile {
      width: 92%;
    }

    &[data-direction="received"] {
      align-self: flex-start;
    }

    &[data-direction="sent"] {
      align-self: flex-end;
      align-items: flex-end;

      .card-surface {
        --card-wash: 6%;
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

      background-color: var(--color-background-indicator-tag);
      color: var(--color-background);
      text-transform: uppercase;
    }

    .card-surface {
      --card-wash: 3.5%;
      --card-edge: inset 0 0 0 var(--border-thickness-xxs)
        color-mix(in srgb, var(--color-foreground) 6%, transparent);

      position: relative;
      width: 100%;
      overflow: hidden;

      border-radius: var(--border-radius-l);
      background-color: color-mix(
        in srgb,
        var(--color-foreground) var(--card-wash),
        transparent
      );
      box-shadow: var(--card-edge);
      transition: box-shadow var(--transition-increment) ease-in-out;

      .card-main {
        display: flex;
        align-items: flex-start;
        gap: var(--gap-m);

        padding: var(--gap-m);
      }

      .card-cover {
        display: flex;
        flex-direction: column;
        flex-shrink: 0;
        width: var(--share-cover-width);
      }

      .card-body {
        display: flex;
        flex-direction: column;
        gap: var(--gap-xs);
        flex: 1;
        min-width: 0;
      }

      .card-top {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--gap-xs);

        height: var(--ni-16);
        margin-block-start: var(--ni-4);

        .tag {
          min-width: 0;
          text-transform: uppercase;
          letter-spacing: var(--tracking-label);
        }
      }

      h4 {
        min-width: 0;
      }

      @media (hover: hover) {
        &:hover {
          box-shadow: var(--card-edge), var(--shadow-floating);
        }
      }
    }
  }
</style>
