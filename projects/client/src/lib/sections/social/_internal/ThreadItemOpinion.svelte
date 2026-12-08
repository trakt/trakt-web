<script lang="ts">
  import RatingIcon from "$lib/components/icons/RatingIcon.svelte";
  import TrackIcon from "$lib/components/icons/TrackIcon.svelte";
  import { REACTIONS_CODE_MAP } from "$lib/components/reactions/constants.ts";
  import ReactionEmoji from "$lib/components/reactions/ReactionEmoji.svelte";
  import { lineClamp } from "$lib/components/text/lineClamp";
  import { getLocale } from "$lib/features/i18n/index.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import SpoilerBlur from "$lib/features/spoilers/components/SpoilerBlur.svelte";
  import type { AnyReaction } from "$lib/requests/models/AnyReaction";
  import type { ShareOpinion } from "$lib/requests/models/ShareOpinion";
  import { toUserRating } from "$lib/utils/formatting/number/toUserRating";
  import { toTranslatedReaction } from "$lib/utils/formatting/string/toTranslatedReaction";
  import { of } from "rxjs";

  const { opinion }: { opinion: ShareOpinion | null } = $props();

  const isSpoilerHidden = of(true);

  const isKnownReaction = (type: string): type is AnyReaction =>
    Object.hasOwn(REACTIONS_CODE_MAP, type);

  const rating = $derived(
    opinion?.rating == null ? null : toUserRating(opinion.rating, getLocale()),
  );
  const note = $derived(opinion?.note?.text?.trim() ? opinion.note : null);
  const hasTake = $derived(
    Boolean(opinion?.watched) || rating != null || opinion?.reaction != null,
  );
</script>

{#snippet noteText(text: string)}
  <p class="opinion-note small secondary" use:lineClamp={{ lines: 2 }}>
    {text}
  </p>
{/snippet}

{#if opinion && (hasTake || note)}
  <div class="trakt-thread-item-opinion">
    {#if hasTake}
      <div class="opinion-take">
        {#if opinion.watched}
          <span
            class="opinion-watched"
            role="img"
            aria-label={m.tag_text_watched()}
          >
            <TrackIcon />
          </span>
        {/if}

        {#if rating != null}
          <span
            class="opinion-rating small"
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
              <span role="img" aria-label={type.replaceAll("_", " ")}
                >{emoji}</span
              >
            {/if}
          </span>
        {/if}
      </div>
    {/if}

    {#if note?.text}
      {#if note.spoiler}
        <SpoilerBlur {isSpoilerHidden} revealType="comment">
          {@render noteText(note.text)}
        </SpoilerBlur>
      {:else}
        {@render noteText(note.text)}
      {/if}
    {/if}
  </div>
{/if}

<style>
  .trakt-thread-item-opinion {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--gap-xs);
    min-width: 0;

    .opinion-take {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--gap-m);
    }

    .opinion-watched {
      display: inline-flex;
      color: var(--color-accent-purple);

      :global(svg) {
        width: var(--ni-20);
        height: var(--ni-20);
      }
    }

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

    .opinion-note {
      min-width: 0;
      font-style: italic;
      overflow-wrap: anywhere;
    }
  }
</style>
