<script lang="ts">
  import BookmarkIcon from "$lib/components/icons/BookmarkIcon.svelte";
  import RatingIcon from "$lib/components/icons/RatingIcon.svelte";
  import TrackIcon from "$lib/components/icons/TrackIcon.svelte";
  import { REACTIONS_CODE_MAP } from "$lib/components/reactions/constants.ts";
  import ReactionEmoji from "$lib/components/reactions/ReactionEmoji.svelte";
  import { getLocale } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { AnyReaction } from "$lib/requests/models/AnyReaction";
  import type { ShareOpinion } from "$lib/requests/models/ShareOpinion";
  import type { UserProfile } from "$lib/requests/models/UserProfile";
  import UserAvatar from "$lib/sections/lists/components/UserAvatar.svelte";
  import { toUserRating } from "$lib/utils/formatting/number/toUserRating";
  import { toTranslatedReaction } from "$lib/utils/formatting/string/toTranslatedReaction";

  type ThreadItemOpinionProps = {
    opinion: ShareOpinion | null;
    sharer: Pick<UserProfile, "avatar" | "slug" | "username" | "isVip">;
  };

  const { opinion, sharer }: ThreadItemOpinionProps = $props();

  const isKnownReaction = (type: string): type is AnyReaction =>
    Object.hasOwn(REACTIONS_CODE_MAP, type);

  const rating = $derived(
    opinion?.rating == null ? null : toUserRating(opinion.rating, getLocale()),
  );
  const isWatchlisted = $derived(
    !opinion?.watched && Boolean(opinion?.watchlisted),
  );
  const hasTake = $derived(
    Boolean(opinion?.watched) ||
      isWatchlisted ||
      rating != null ||
      opinion?.reaction != null,
  );
</script>

{#if opinion && hasTake}
  <div class="trakt-thread-item-opinion">
    <UserAvatar user={sharer} size="tiny" linked={false} />
    {#if rating != null}
      <span
        class="opinion-rating bold"
        role="img"
        aria-label={m.label_share_response_rating({ rating })}
      >
        <RatingIcon variant="user" />
        <span>{rating}</span>
      </span>
    {/if}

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

    {#if opinion.watched && rating == null}
      <span class="opinion-status" role="img" aria-label={m.tag_text_watched()}>
        <TrackIcon />
      </span>
    {:else if isWatchlisted}
      <span
        class="opinion-status"
        role="img"
        aria-label={m.tag_text_watchlisted()}
      >
        <BookmarkIcon state="added" />
      </span>
    {/if}
  </div>
{/if}

<style>
  .trakt-thread-item-opinion {
    display: flex;
    align-items: center;
    gap: var(--gap-s);

    min-height: var(--ni-24);

    .opinion-rating {
      display: inline-flex;
      align-items: center;
      gap: var(--gap-xxs);

      :global(svg) {
        width: var(--ni-16);
        height: var(--ni-16);
      }
    }

    .opinion-reaction {
      display: inline-flex;
      --reaction-emoji-box: var(--ni-20);
      --reaction-emoji-size: var(--ni-18);
    }

    .opinion-status {
      display: inline-flex;
      color: var(--color-accent-purple);

      :global(svg) {
        width: var(--ni-18);
        height: var(--ni-18);
      }
    }
  }
</style>
