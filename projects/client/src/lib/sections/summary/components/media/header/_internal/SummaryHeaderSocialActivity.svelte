<script lang="ts">
  import LiveDot from "$lib/components/live-dot/LiveDot.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { MediaSocial } from "$lib/requests/models/MediaSocial";
  import type { MediaSocialQueryTarget } from "$lib/requests/queries/media/mediaSocialQuery.ts";
  import { useFollowedWatching } from "$lib/sections/watching-now/useFollowedWatching.ts";
  import { fromRune } from "$lib/utils/store/fromRune.svelte.ts";
  import UserAvatar from "$lib/sections/lists/components/UserAvatar.svelte";
  import { toDisplayableName } from "$lib/utils/profile/toDisplayableName";
  import { useRecommendedBy } from "$lib/sections/summary/components/recommended-by/useRecommendedBy.ts";
  import { toSocialDrawerRows } from "$lib/sections/summary/components/social/toSocialDrawerRows.ts";
  import SocialActivityLine from "$lib/sections/summary/components/social/SocialActivityLine.svelte";
  import { languageTag } from "$lib/features/i18n";
  import { toCompactTimeAgo } from "$lib/utils/formatting/date/toCompactTimeAgo.ts";

  /* Tablet only: the row's "when", and the quote beneath it. */
  function toWhen(entry: MediaSocial | Nil) {
    const date = entry?.watched?.lastWatchedAt ?? entry?.watchlisted?.listedAt;
    if (!date) return null;

    return toCompactTimeAgo(new Date(), date, languageTag());
  }

  /*
    Who among your follows has touched this title, as a strip column rather than a
    single pill. Structurally identical to the watch-options list - avatar, name,
    one line of detail - so the columns of the masthead strip read as one system.

    Only the first few entries appear; the section chevron opens the full drawer.
  */
  const {
    entries,
    target,
    limit,
  }: {
    entries: ReadonlyArray<MediaSocial>;
    target: MediaSocialQueryTarget;
    limit: number;
  } = $props();

  /*
    Anyone you follow who is watching this right now leads the column: it is
    the one entry that changes while the page is open. They take the first
    rows and are not repeated among the activity below. Whoever shared the
    title with you comes next, ahead of the feed's order, as in the drawer.
  */
  const target$ = fromRune(() => target);
  const { entries: watching } = useFollowedWatching(target$);
  const { recommendedBy } = useRecommendedBy(target$);

  const liveRows = $derived(($watching ?? []).slice(0, limit));
  const liveSlugs = $derived(new Set(liveRows.map((entry) => entry.user.slug)));
  const rows = $derived(
    toSocialDrawerRows({ entries, recommendedBy: $recommendedBy }),
  );
  const activityRows = $derived(
    [...rows.shared, ...rows.rest]
      .filter((row) => !liveSlugs.has(row.user.slug))
      .slice(0, Math.max(0, limit - liveRows.length)),
  );
</script>

<div class="trakt-summary-header-social-activity">
  {#each liveRows as entry (entry.key)}
    {@const color = entry.nowPlaying.action === "checkin" ? "purple" : "green"}
    <div class="activity-row">
      <span class="activity-avatar">
        <UserAvatar user={entry.user} />
      </span>

      <span class="activity-info">
        <span class="activity-name ellipsis">
          <bdi>{toDisplayableName(entry.user)}</bdi>
        </span>

        <span class="activity-meta">
          <LiveDot {color} />
          <span class="activity-label">{m.tag_text_watching_now_live()}</span>
        </span>
      </span>
    </div>
  {/each}

  {#each activityRows as row (row.key)}
    {@const when = row.isShared ? null : toWhen(row.activity)}
    <div class="activity-row">
      <span class="activity-avatar">
        <UserAvatar user={row.user} />
      </span>

      <span class="activity-info">
        <span class="activity-name-row">
          <span class="activity-name ellipsis">
            <bdi>{toDisplayableName(row.user)}</bdi>
          </span>
          {#if when}
            <span class="activity-when">{when}</span>
          {/if}
        </span>

        <span class="activity-meta">
          <SocialActivityLine entry={row.activity} isShared={row.isShared} />
        </span>

        {#if row.activity?.watched?.comment}
          <span class="activity-quote">
            {row.activity.watched.comment.comment}
          </span>
        {/if}
      </span>
    </div>
  {/each}
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-summary-header-social-activity {
    display: flex;
    flex-direction: column;
    gap: var(--summary-header-row-gap, var(--ni-12));

    width: 100%;
  }

  .activity-row {
    display: flex;
    align-items: center;
    gap: var(--gap-s);

    /* The strip's shared row, so every column scans at the same rhythm. */
    min-height: var(--summary-header-row-height, var(--ni-44));
    box-sizing: border-box;

    min-width: 0;
  }

  .activity-avatar {
    display: flex;
    align-items: center;
    flex: none;

    justify-content: center;

    /* The drawer's 44px avatar, filling the strip's 44px cell: flush with
       the column's edge like the subline above it, and the names start where
       the Insights titles do. */
    width: var(--summary-header-tile, var(--ni-44));
    height: var(--summary-header-tile, var(--ni-44));
  }

  .activity-info {
    display: flex;
    flex-direction: column;

    min-width: 0;
  }

  .activity-name-row {
    display: contents;
  }

  .activity-when,
  .activity-quote {
    display: none;
  }

  .activity-name {
    font-size: var(--font-size-text);
    font-weight: 700;
    line-height: var(--ni-20);
    color: var(--color-text-primary);
  }

  .activity-meta {
    display: flex;
    align-items: center;
    gap: var(--ni-6);

    min-width: 0;
    height: var(--ni-16);
  }

  /* Sized on the span: the global sheet sets every bare span to 14px. */
  .activity-meta,
  .activity-label {
    font-size: var(--font-size-text-small);
    line-height: var(--ni-16);
    color: var(--color-text-quiet);
  }

  .activity-label {
    min-width: 0;

    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  /*
    Tablet reads as rows split by hairlines: the name with its "when" pushed
    to the far end, the facts beneath, and the friend's own words after.
    Desktop keeps the compact column above.
  */
  @include for-tablet-lg {
    .trakt-summary-header-social-activity {
      gap: 0;
    }

    .activity-row {
      align-items: flex-start;
      padding-block: var(--ni-12);

      & + .activity-row {
        border-block-start: 1px solid var(--color-border);
      }
    }

    .activity-info {
      flex: 1;
    }

    .activity-name-row {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: var(--ni-8);

      min-width: 0;
    }

    .activity-name {
      font-size: 0.9375rem;
    }

    .activity-when {
      display: block;
      flex: none;

      font-size: var(--font-size-text-small);
      color: var(--color-text-quiet);
    }

    .activity-quote {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      line-clamp: 2;
      overflow: hidden;

      margin-top: var(--ni-4);

      font-size: 0.8125rem;
      line-height: var(--ni-18);
      color: var(--color-text-secondary);
    }
  }
</style>
