<script lang="ts">
  import CaretRightIcon from "$lib/components/icons/CaretRightIcon.svelte";
  import LikeIcon from "$lib/components/icons/LikeIcon.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import { languageTag } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import { DpadNavigationType } from "$lib/features/navigation/models/DpadNavigationType";
  import type { MediaListSummary } from "$lib/requests/models/MediaListSummary.ts";
  import UserAvatar from "$lib/sections/lists/components/UserAvatar.svelte";
  import { toGroupedNumber } from "$lib/utils/formatting/number/toGroupedNumber.ts";
  import { toHumanNumber } from "$lib/utils/formatting/number/toHumanNumber.ts";
  import { toDisplayableName } from "$lib/utils/profile/toDisplayableName";
  import { getListUrl } from "./_internal/getListUrl.ts";

  const { list, source }: { list: MediaListSummary; source?: string } =
    $props();

  const posterLimit = 3;
  const posters = $derived(list.posters.slice(0, posterLimit));

  const owner = $derived(
    list.user.isDeleted
      ? m.text_deleted_username()
      : toDisplayableName(list.user),
  );
  const itemCount = $derived(
    m.label_list_item_count({
      count: toGroupedNumber(list.count, languageTag()),
    }),
  );

  const likes = $derived(toHumanNumber(list.likeCount, languageTag()));
  const likesLabel = $derived(
    m.label_list_like_count({
      count: toGroupedNumber(list.likeCount, languageTag()),
    }),
  );

  const { track } = useTrack(AnalyticsEvent.Drilldown);
</script>

<!--
  A list as one compact row: three posters fanned, the name, then who made it
  and how big it is, and how liked. The whole row is the link - there is one
  thing to do with it - so the avatar is not a link of its own. Divs rather
  than p/span for the text, because Link makes those inherit its colour and
  the name and the byline need their own.
-->
<div class="trakt-list-row-item" role="listitem">
<Link
  href={getListUrl({ type: "user-list", list })}
  color="inherit"
  navigationType={DpadNavigationType.Item}
  onclick={() => source && track({ source, type: "list" })}
>
  <div class="trakt-list-row">
    <div class="list-row-posters" style:--poster-count={posters.length}>
      {#each posters as poster, index (`${list.id}_poster_${index}`)}
        <div class="list-row-poster" style:--poster-index={index}>
          <CrossOriginImage src={poster.url.thumb} alt="" />
        </div>
      {/each}
    </div>

    <div class="list-row-text">
      <div class="list-row-name ellipsis">{list.name}</div>
      <div class="list-row-meta">
        <div class="list-row-avatar">
          <UserAvatar user={list.user} size="small" linked={false} />
        </div>
        <div class="list-row-meta-text ellipsis">{owner} · {itemCount}</div>
      </div>
    </div>

    <!-- A list nobody has liked yet just leaves the space empty rather
         than say so. -->
    {#if list.likeCount > 0}
      <div
        class="list-row-likes"
        role="img"
        aria-label={likesLabel}
        title={likesLabel}
      >
        <LikeIcon />
        <div class="list-row-likes-count">{likes}</div>
      </div>
    {/if}

    <div class="list-row-caret" aria-hidden="true"><CaretRightIcon /></div>
  </div>
</Link>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-list-row-item {
    display: flex;

    :global(.trakt-link) {
      display: flex;
      text-decoration: none;
      border-radius: var(--border-radius-l);
    }
  }

  .trakt-list-row {
    --poster-width: var(--ni-40);
    --poster-height: var(--ni-60);
    --poster-step: var(--ni-14);

    display: flex;
    align-items: center;
    gap: var(--gap-m);

    width: var(--width-list-card);
    height: var(--height-list-row-card);
    padding: var(--ni-14) var(--ni-16);
    box-sizing: border-box;

    border: var(--border-thickness-xxs) solid var(--color-border);
    border-radius: var(--border-radius-l);

    transition: background-color var(--transition-increment) ease-in-out;

    @include for-mouse {
      &:hover {
        background-color: color-mix(
          in srgb,
          var(--color-foreground) 4%,
          transparent
        );
      }
    }
  }

  /* Fanned left to right, the front poster the last one in. */
  .list-row-posters {
    position: relative;
    flex: none;

    width: calc(
      var(--poster-width) + var(--poster-step) * (var(--poster-count) - 1)
    );
    height: var(--poster-height);
  }

  .list-row-poster {
    position: absolute;
    top: 0;
    inset-inline-start: calc(var(--poster-step) * var(--poster-index));
    z-index: var(--poster-index);

    width: var(--poster-width);
    height: var(--poster-height);

    border-radius: var(--border-radius-s);
    overflow: hidden;
    box-shadow: var(--ni-2) 0 var(--ni-6)
      color-mix(in srgb, var(--color-shadow) 45%, transparent);

    :global(img) {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .list-row-text {
    display: flex;
    flex-direction: column;
    gap: var(--ni-2);
    flex: 1;
    min-width: 0;
  }

  .list-row-name {
    font-size: var(--font-size-text);
    font-weight: 600;
    line-height: var(--ni-20);
    color: var(--color-text-primary);
  }

  .list-row-meta {
    display: flex;
    align-items: center;
    gap: var(--ni-6);
    min-width: 0;

    font-size: var(--font-size-text-small);
    line-height: var(--ni-16);
    color: var(--color-text-secondary);
  }

  .list-row-meta-text {
    min-width: 0;
  }

  /* The profile avatar at byline size: it leads the name the way a face
     leads a signature, so it shrinks to the line and its ring thins to
     match. Scoped through the row, which out-ranks the avatar's own size
     and tier-ring rules. */
  .list-row-meta .list-row-avatar {
    display: flex;
    flex: none;

    :global(.trakt-user-avatar) {
      width: var(--ni-18);
      height: var(--ni-18);
    }

    :global(img) {
      border-width: var(--border-thickness-xxs);
    }
  }

  .list-row-likes {
    display: flex;
    align-items: center;
    flex: none;
    gap: var(--ni-4);

    font-size: var(--font-size-text-small);
    font-weight: 600;
    line-height: var(--ni-16);
    font-variant-numeric: tabular-nums;
    color: var(--color-text-secondary);

    :global(svg) {
      width: var(--ni-12);
      height: var(--ni-12);
    }
  }

  .list-row-caret {
    display: flex;
    flex: none;
    color: var(--color-text-secondary);

    :global(svg) {
      width: var(--ni-10);
      height: var(--ni-10);
    }
  }
</style>
