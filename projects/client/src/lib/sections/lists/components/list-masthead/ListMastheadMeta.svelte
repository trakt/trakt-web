<script lang="ts">
  import { languageTag } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { MediaListSummary } from "$lib/requests/models/MediaListSummary.ts";
  import UserAvatar from "$lib/sections/lists/components/UserAvatar.svelte";
  import UserProfileLink from "$lib/sections/lists/components/UserProfileLink.svelte";
  import { toGroupedNumber } from "$lib/utils/formatting/number/toGroupedNumber.ts";
  import { toHumanNumber } from "$lib/utils/formatting/number/toHumanNumber.ts";

  const {
    list,
    showOwner,
  }: { list: MediaListSummary; showOwner: boolean } = $props();

  const titles = $derived(
    list.count === 1
      ? m.text_list_masthead_titles_one({ count: toGroupedNumber(list.count, languageTag()) })
      : m.text_list_masthead_titles_other({ count: toGroupedNumber(list.count, languageTag()) }),
  );

  const likes = $derived(
    list.likeCount === 1
      ? m.text_list_masthead_likes_one({ count: toHumanNumber(list.likeCount, languageTag()) })
      : m.text_list_masthead_likes_other({ count: toHumanNumber(list.likeCount, languageTag()) }),
  );
</script>

<div class="trakt-list-masthead-meta">
  {#if showOwner}
    <span class="meta-owner">
      <UserAvatar user={list.user} size="small" />
      <span class="owner-by">{m.text_by()}</span>
      <UserProfileLink user={list.user} />
    </span>
    <span class="meta-dot" aria-hidden="true">·</span>
  {/if}

  <span class="meta-fact">{titles}</span>
  <span class="meta-dot" aria-hidden="true">·</span>
  <span class="meta-fact">{likes}</span>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-list-masthead-meta {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;

    color: var(--color-text-secondary);

    .meta-fact,
    .meta-dot,
    .owner-by {
      font-size: calc(var(--ni-14) + var(--ni-1));
      line-height: var(--ni-22);

      @include for-tablet-sm-and-below {
        font-size: var(--ni-14);
      }
    }

    .meta-fact,
    .owner-by {
      white-space: nowrap;
    }

    .owner-by {
      text-transform: capitalize;
    }

    .meta-dot {
      margin-inline: calc(var(--ni-4) * 2);

      color: var(--color-text-quiet);
      opacity: 0.6;
    }
  }

  .meta-owner {
    display: inline-flex;
    align-items: center;
    gap: var(--ni-6);

    min-width: 0;

    :global(.trakt-user-avatar) {
      width: var(--ni-24);
      height: var(--ni-24);
    }

    :global(p) {
      font-size: calc(var(--ni-14) + var(--ni-1));
      line-height: var(--ni-22);

      @include for-tablet-sm-and-below {
        font-size: var(--ni-14);
      }
    }
  }
</style>
