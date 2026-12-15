<script lang="ts">
  import BookmarkIcon from "$lib/components/icons/BookmarkIcon.svelte";
  import ShareIcon from "$lib/components/icons/ShareIcon.svelte";
  import TrackIcon from "$lib/components/icons/TrackIcon.svelte";
  import { languageTag } from "$lib/features/i18n";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { MediaSocial } from "$lib/requests/models/MediaSocial.ts";
  import UserRating from "$lib/sections/components/UserRating.svelte";
  import { toHumanDuration } from "$lib/utils/formatting/date/toHumanDuration";
  import SocialActivityTag from "./_internal/SocialActivityTag.svelte";
  import { toSocialLineEntries } from "./_internal/toSocialLineEntries.ts";

  /*
    What a follow did with this title, every fact in one fixed order -
    watched, watchlisted, score, review - so the line only grows to the right
    and the same fact sits in the same place down a column. Watched and
    watchlisted carry the tray's own marks, the double tick and the bookmark,
    so the two words never read as one.

    One line: a fact that does not fit drops off the end whole instead of
    being cut mid-word. `isShared` opens the line with the share in place of
    watched and watchlisted. `detailed` is the drawer's room - time watched after
    the plays, and the review as a link to it.
  */
  const {
    entry,
    detailed = false,
    isShared = false,
  }: {
    entry: MediaSocial | Nil;
    detailed?: boolean;
    isShared?: boolean;
  } = $props();

  const activities = $derived(toSocialLineEntries({ entry, isShared }));
</script>

<span class="trakt-social-activity-line">
  {#each activities as activity, index (activity.key)}
    <span class="activity-fact">
      {#if index > 0}
        <span class="activity-separator" aria-hidden="true">·</span>
      {/if}

      {#if activity.type === "shared"}
        <span class="activity-glyph is-outline" aria-hidden="true">
          <ShareIcon />
        </span>
        <span class="activity-text ellipsis">{m.tag_text_shared()}</span>
      {:else if activity.type === "watch"}
        <span class="activity-glyph" aria-hidden="true">
          <TrackIcon size="small" />
        </span>
        <span class="activity-text ellipsis">
          {activity.playCount > 1
            ? m.tag_text_plays({ number: activity.playCount })
            : m.tag_text_watched()}
        </span>
        {#if detailed && activity.minutesWatched}
          <span class="activity-separator" aria-hidden="true">·</span>
          <span class="activity-text">
            {toHumanDuration(
              { minutes: activity.minutesWatched },
              languageTag(),
            )}
          </span>
        {/if}
      {:else if activity.type === "watchlist"}
        <span class="activity-glyph" aria-hidden="true">
          <BookmarkIcon state="added" />
        </span>
        <span class="activity-text ellipsis">{m.tag_text_watchlisted()}</span>
      {:else if activity.type === "rating"}
        <span class="activity-score">
          <UserRating rating={activity.rating} />
        </span>
      {:else if detailed}
        <SocialActivityTag {activity} variant="text" />
      {:else}
        <span class="activity-text ellipsis">{m.tag_text_reviewed()}</span>
      {/if}
    </span>
  {/each}
</span>

<style>
  .trakt-social-activity-line {
    display: flex;
    flex-wrap: wrap;
    align-items: center;

    min-width: 0;
    height: var(--ni-16);
    overflow: hidden;

    font-size: inherit;
    line-height: var(--ni-16);
    color: inherit;
  }

  .activity-fact {
    display: inline-flex;
    align-items: center;
    gap: var(--ni-4);

    min-width: 0;
    height: var(--ni-16);
  }

  .activity-fact + .activity-fact {
    padding-inline-start: var(--ni-4);
  }

  /* Set on the spans themselves: the global sheet types every bare span. */
  .activity-fact,
  .activity-separator,
  .activity-text {
    font-size: inherit;
    color: inherit;
  }

  .activity-text {
    white-space: nowrap;
  }

  .activity-glyph {
    display: inline-flex;
    flex: none;

    width: var(--ni-12);
    height: var(--ni-12);

    :global(svg) {
      width: 100%;
      height: 100%;
    }

    /*
      Fill only. The column draws this line in a see-through grey, and a
      stroke over a fill of the same see-through colour doubles up at the
      edge - the bookmark grew a pale outline the drawer's opaque grey hid.
    */
    &:not(.is-outline) :global(svg path) {
      stroke: none;
    }
  }

  /* The score is the line's one bright mark; the rest stays quiet. */
  .activity-score {
    display: inline-flex;
    flex: none;
    font-variant-numeric: tabular-nums;

    :global(.trakt-user-rating) {
      gap: var(--ni-2);
      color: var(--color-text-primary);
    }

    :global(.trakt-user-rating span) {
      font-size: inherit;
      font-weight: 700;
      line-height: var(--ni-16);
    }

    :global(.trakt-user-rating svg) {
      width: var(--ni-12);
      height: var(--ni-12);
    }
  }
</style>
