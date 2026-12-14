<script lang="ts">
  import BookmarkIcon from "$lib/components/icons/BookmarkIcon.svelte";
  import { REACTIONS_CODE_MAP } from "$lib/components/reactions/constants.ts";
  import ReactionEmoji from "$lib/components/reactions/ReactionEmoji.svelte";
  import StemTag from "$lib/components/tags/StemTag.svelte";
  import { getLocale } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { AnyReaction } from "$lib/requests/models/AnyReaction";
  import type { ShareOpinion } from "$lib/requests/models/ShareOpinion";
  import UserRating from "$lib/sections/components/UserRating.svelte";
  import { toUserRating } from "$lib/utils/formatting/number/toUserRating";
  import { toTranslatedReaction } from "$lib/utils/formatting/string/toTranslatedReaction";

  const { opinion }: { opinion: ShareOpinion | null } = $props();

  const isKnownReaction = (type: string): type is AnyReaction =>
    Object.hasOwn(REACTIONS_CODE_MAP, type);

  const hasReaction = $derived(opinion?.reaction != null);
  const hasRating = $derived(opinion?.rating != null);
  const isWatchlisted = $derived(
    !opinion?.watched && Boolean(opinion?.watchlisted),
  );
  const hasTake = $derived(hasReaction || hasRating || isWatchlisted);
</script>

{#snippet dot()}
  <span class="opinion-dot" aria-hidden="true">·</span>
{/snippet}

{#if opinion && hasTake}
  <div class="trakt-thread-item-opinion">
    <StemTag>
      {#if opinion.reaction}
        {@const { type, emoji } = opinion.reaction}
        <span class="opinion-reaction">
          {#if isKnownReaction(type)}
            <ReactionEmoji
              code={REACTIONS_CODE_MAP[type]}
              label={toTranslatedReaction(type)}
            />
          {:else}
            <span role="img" aria-label={type.replaceAll("_", " ")}>{emoji}</span>
          {/if}
        </span>
      {/if}

      {#if opinion.rating != null}
        {#if hasReaction}
          {@render dot()}
        {/if}
        <span
          role="img"
          aria-label={m.label_share_response_rating({
            rating: toUserRating(opinion.rating, getLocale()),
          })}
        >
          <UserRating rating={opinion.rating} size="small" />
        </span>
      {/if}

      {#if isWatchlisted}
        {#if hasReaction || hasRating}
          {@render dot()}
        {/if}
        <span
          class="opinion-watchlisted"
          role="img"
          aria-label={m.tag_text_watchlisted()}
        >
          <BookmarkIcon state="added" />
        </span>
      {/if}
    </StemTag>
  </div>
{/if}

<style>
  .trakt-thread-item-opinion {
    display: flex;
    flex-shrink: 0;

    :global(.trakt-tag) {
      cursor: default;
      user-select: none;
    }

    .opinion-reaction {
      display: inline-flex;
      --reaction-emoji-box: var(--ni-16);
      --reaction-emoji-size: var(--ni-14);
    }

    .opinion-dot {
      opacity: var(--de-emphasized-opacity);
    }

    .opinion-watchlisted {
      display: inline-flex;
      opacity: var(--de-emphasized-opacity);

      :global(svg) {
        width: var(--ni-12);
        height: var(--ni-12);
      }
    }
  }
</style>
