<script lang="ts">
  import CheckIcon from "$lib/components/icons/CheckIcon.svelte";
  import ClockIcon from "$lib/components/icons/ClockIcon.svelte";
  import EyeIcon from "$lib/components/icons/EyeIcon.svelte";
  import RatingIcon from "$lib/components/icons/RatingIcon.svelte";
  import { REACTIONS_CODE_MAP } from "$lib/components/reactions/constants.ts";
  import ReactionEmoji from "$lib/components/reactions/ReactionEmoji.svelte";
  import { lineClamp } from "$lib/components/text/lineClamp";
  import { getLocale } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import SpoilerBlur from "$lib/features/spoilers/components/SpoilerBlur.svelte";
  import type { AnyReaction } from "$lib/requests/models/AnyReaction";
  import type { ShareThreadItem } from "$lib/requests/models/ShareThreadItem";
  import type { UserProfile } from "$lib/requests/models/UserProfile";
  import UserAvatar from "$lib/sections/lists/components/UserAvatar.svelte";
  import { toHumanTimeSince } from "$lib/utils/formatting/date/toHumanTimeSince";
  import { toUserRating } from "$lib/utils/formatting/number/toUserRating";
  import { toTranslatedReaction } from "$lib/utils/formatting/string/toTranslatedReaction";
  import { of } from "rxjs";

  type ThreadItemFooterProps = {
    item: ShareThreadItem;
    friend: UserProfile;
  };

  const { item, friend }: ThreadItemFooterProps = $props();

  const isSpoilerHidden = of(true);

  const isKnownReaction = (type: string): type is AnyReaction =>
    Object.hasOwn(REACTIONS_CODE_MAP, type);

  const openedAgo = $derived(
    item.openedAt == null
      ? null
      : toHumanTimeSince(new Date(), item.openedAt, getLocale()),
  );

  const response = $derived(item.response);
  const rating = $derived(
    response?.rating == null
      ? null
      : toUserRating(response.rating, getLocale()),
  );
  const note = $derived(response?.note?.text?.trim() ? response.note : null);
</script>

{#snippet noteText(text: string)}
  <p class="footer-note small secondary" use:lineClamp={{ lines: 2 }}>
    {text}
  </p>
{/snippet}

<footer class="trakt-thread-item-footer">
  <div class="footer-row">
    <UserAvatar user={friend} size="tiny" linked={false} />

    {#if openedAgo != null}
      <span
        class="footer-status small secondary"
        role="img"
        aria-label={m.text_share_opened_time_ago({ time: openedAgo })}
      >
        <EyeIcon />
        <span>{openedAgo}</span>
      </span>
    {:else}
      <span class="footer-status small secondary">
        <ClockIcon />
        <span>{m.text_share_not_opened()}</span>
      </span>
    {/if}

    {#if response?.watched}
      <span class="footer-status small">
        <CheckIcon />
        <span>{m.tag_text_watched()}</span>
      </span>
    {/if}

    {#if rating != null}
      <span
        class="footer-status small"
        role="img"
        aria-label={m.label_share_response_rating({ rating })}
      >
        <RatingIcon variant="user" />
        <span>{rating}</span>
      </span>
    {/if}

    {#if response?.reaction}
      {@const { type, emoji } = response.reaction}
      <span class="footer-status footer-reaction small">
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
  </div>

  {#if note?.text}
    {#if note.spoiler}
      <SpoilerBlur {isSpoilerHidden} revealType="comment">
        {@render noteText(note.text)}
      </SpoilerBlur>
    {:else}
      {@render noteText(note.text)}
    {/if}
  {/if}
</footer>

<style>
  .trakt-thread-item-footer {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xxs);

    padding: var(--ni-6) var(--ni-14) var(--ni-6) var(--ni-8);

    border-block-start: var(--ni-1) solid
      color-mix(in srgb, var(--purple-500) 22%, transparent);
    background-color: color-mix(in srgb, var(--color-shadow) 8%, transparent);

    .footer-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--gap-xs);
    }

    .footer-status {
      display: inline-flex;
      align-items: center;
      gap: var(--gap-micro);

      :global(svg) {
        width: var(--ni-14);
        height: var(--ni-14);
      }
    }

    .footer-reaction {
      --reaction-emoji-box: var(--ni-16);
      --reaction-emoji-size: var(--ni-14);
    }

    .footer-note {
      min-width: 0;
      font-style: italic;
      overflow-wrap: anywhere;
    }
  }
</style>
