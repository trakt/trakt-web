<script lang="ts">
  import BookmarkIcon from "$lib/components/icons/BookmarkIcon.svelte";
  import ShareIcon from "$lib/components/icons/ShareIcon.svelte";
  import LiveDot from "$lib/components/live-dot/LiveDot.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import { languageTag } from "$lib/features/i18n";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { MediaSocial } from "$lib/requests/models/MediaSocial";
  import type { WatchingNowEntry } from "$lib/sections/watching-now/models/WatchingNowEntry.ts";
  import type { MediaSocialQueryTarget } from "$lib/requests/queries/media/mediaSocialQuery.ts";
  import UserRating from "$lib/sections/components/UserRating.svelte";
  import UserAvatar from "$lib/sections/lists/components/UserAvatar.svelte";
  import { useRecommendedBy } from "$lib/sections/summary/components/recommended-by/useRecommendedBy.ts";
  import { toSocialDrawerRows } from "$lib/sections/summary/components/social/toSocialDrawerRows.ts";
  import { toSocialSubline } from "$lib/sections/summary/components/social/toSocialSubline.ts";
  import { useFollowedWatching } from "$lib/sections/watching-now/useFollowedWatching.ts";
  import { toCompactTimeAgo } from "$lib/utils/formatting/date/toCompactTimeAgo.ts";
  import { toDisplayableName } from "$lib/utils/profile/toDisplayableName";
  import { fromRune } from "$lib/utils/store/fromRune.svelte.ts";

  /*
    The phone's Social: a summary line over a sideways scroller of friend
    cards, one person per card, ending in a "+N more" card that opens the full
    list. Same data as the column the wider layouts use (the follows' entries
    plus whoever is watching right now), so the two never disagree.
  */
  type MoreLink = {
    href: string;
    noscroll?: boolean;
    replacestate?: boolean;
    label: string;
  };

  const {
    entries,
    target,
    limit,
    more,
  }: {
    entries: ReadonlyArray<MediaSocial>;
    target: MediaSocialQueryTarget;
    limit: number;
    more: MoreLink;
  } = $props();

  const target$ = fromRune(() => target);
  const { entries: watching } = useFollowedWatching(target$);
  const { recommendedBy } = useRecommendedBy(target$);

  const rows = $derived(
    toSocialDrawerRows({ entries, recommendedBy: $recommendedBy }),
  );

  type Card = {
    key: string;
    user: MediaSocial["user"] | WatchingNowEntry["user"];
    entry: MediaSocial | Nil;
    isLive: boolean;
    isShared: boolean;
  };

  const liveSlugs = $derived(
    new Set(($watching ?? []).map((entry) => entry.user.slug)),
  );

  const cards = $derived.by<ReadonlyArray<Card>>(() => {
    const people = [...rows.shared, ...rows.rest];
    const known = new Set(people.map((row) => row.user.slug));
    const liveOnly = ($watching ?? [])
      .filter((entry) => !known.has(entry.user.slug))
      .map((entry) => ({
        key: entry.key,
        user: entry.user,
        entry: undefined,
        isLive: true,
        isShared: false,
      }));
    const active = people.map((row) => ({
      key: row.key,
      user: row.user,
      entry: row.activity,
      isLive: liveSlugs.has(row.user.slug),
      isShared: row.isShared,
    }));

    return [...liveOnly, ...active].sort(
      (a, b) => Number(b.isLive) - Number(a.isLive),
    );
  });

  const shown = $derived(cards.slice(0, limit));
  const hiddenCount = $derived(cards.length - shown.length);

  const stack = $derived(cards.slice(0, 3));
  const watchedCount = $derived(
    entries.filter((entry) => entry.watched != null).length,
  );
  const allWatched = $derived(
    entries.length > 0 && watchedCount === entries.length,
  );

  const ratings = $derived(
    entries.flatMap((entry) => entry.watched?.rating?.rating ?? []),
  );
  const average = $derived(
    ratings.length === 0
      ? null
      : ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length,
  );

  const lead = $derived(
    watchedCount === 1
      ? m.text_social_friends_count_one({ count: 1 })
      : m.text_social_friends_count_other({ count: watchedCount }),
  );
  const activitiesLine = $derived(toSocialSubline(entries));

  function toWhen(entry: MediaSocial | Nil) {
    const date =
      entry?.watched?.lastWatchedAt ?? entry?.watchlisted?.listedAt;
    if (!date) return null;

    return toCompactTimeAgo(new Date(), date, languageTag());
  }

  function toPlays(plays: number) {
    return plays === 1
      ? m.tag_text_play({ number: plays })
      : m.text_play_count({ count: plays });
  }
</script>

<div class="trakt-summary-header-social-cards">
  <div class="social-summary">
    <span class="social-stack">
      {#each stack as card (card.key)}
        <span class="social-stack-avatar">
          <UserAvatar user={card.user} size="small" linked={false} />
        </span>
      {/each}
    </span>

    <span class="social-summary-text">
      {#if allWatched}
        <span class="social-lead">{lead}</span>
        <span class="social-rest">{m.text_social_friends_watched()}</span>
      {:else}
        <span class="social-lead">{activitiesLine.lead}</span>
        {#if activitiesLine.rest}
          <span class="social-separator" aria-hidden="true">·</span>
          <span class="social-rest">{activitiesLine.rest}</span>
        {/if}
      {/if}
    </span>

    {#if average != null}
      <span class="social-average">
        <span class="social-rest">{m.text_social_average_rating()}</span>
        <span class="social-average-value"><UserRating rating={average} /></span>
      </span>
    {/if}
  </div>

  <ul class="social-scroller">
    {#each shown as card (card.key)}
      {@const rating = card.entry?.watched?.rating?.rating}
      {@const isWatchlistedOnly = !card.isShared &&
        card.entry?.watchlisted != null && card.entry.watched == null}
      {@const when = card.isShared ? null : toWhen(card.entry)}
      <li class="social-card" class:is-live={card.isLive}>
        <span class="social-card-avatar">
          <UserAvatar user={card.user} />
        </span>

        <span class="social-card-name ellipsis">
          <bdi>{toDisplayableName(card.user)}</bdi>
        </span>

        {#if isWatchlistedOnly}
          <span class="social-card-watchlisted">
            <BookmarkIcon state="added" />
            {m.tag_text_watchlisted()}
          </span>
        {:else if rating != null}
          <span class="social-card-rating">
            <UserRating {rating} />
          </span>
        {:else if !card.isShared}
          <span class="social-card-unrated">{m.text_social_not_rated()}</span>
        {/if}

        {#if card.isShared}
          <span class="social-card-shared">
            <ShareIcon />
            {m.tag_text_shared()}
          </span>
        {:else if card.entry?.watched}
          <span class="social-card-plays">
            {toPlays(card.entry.watched.plays)}
          </span>
        {/if}

        {#if card.isLive}
          <span class="social-card-live">
            <LiveDot />
            {m.text_social_watching_status()}
          </span>
        {:else if when}
          <span class="social-card-when">{when}</span>
        {/if}
      </li>
    {/each}

    {#if hiddenCount > 0}
      <li class="social-card social-card-more">
        <Link
          href={more.href}
          noscroll={more.noscroll}
          replacestate={more.replacestate}
          label={more.label}
          color="inherit"
        >
          <span class="social-more-count">
            {m.text_social_more_count({ count: hiddenCount })}
          </span>
        </Link>
      </li>
    {/if}
  </ul>
</div>

<style lang="scss">
  .trakt-summary-header-social-cards {
    display: flex;
    flex-direction: column;
    gap: var(--ni-12);

    width: 100%;
    min-width: 0;
  }

  .social-summary {
    display: flex;
    align-items: center;
    gap: var(--ni-8);

    min-height: var(--ni-24);
    white-space: nowrap;
  }

  .social-summary-text {
    display: inline-flex;
    align-items: center;
    gap: var(--ni-4);

    min-width: 0;
  }

  .social-average {
    display: inline-flex;
    align-items: center;
    gap: var(--ni-4);

    margin-inline-start: auto;
    font-variant-numeric: tabular-nums;
  }

  .social-average-value :global(.trakt-user-rating) {
    gap: var(--ni-2);
    color: var(--color-text-primary);
  }

  .social-average-value :global(.trakt-user-rating span) {
    font-size: var(--font-size-text-small);
    font-weight: 700;
  }

  .social-average-value :global(.trakt-user-rating svg) {
    width: var(--ni-12);
    height: var(--ni-12);
  }

  /* Sized on the spans: the global sheet sets every bare span to 14px. */
  .social-lead,
  .social-rest,
  .social-separator {
    font-size: var(--font-size-text-small);
  }

  .social-separator {
    color: var(--color-text-quiet);
  }

  .social-lead {
    font-weight: 700;
    color: var(--color-text-primary);
  }

  .social-rest {
    color: var(--color-text-quiet);
  }

  .social-stack {
    display: inline-flex;
    flex: none;
    align-items: center;
  }

  .social-stack-avatar {
    display: inline-flex;

    width: var(--ni-24);
    height: var(--ni-24);

    border-radius: 50%;
    box-shadow: 0 0 0 var(--ni-2) var(--color-background);

    :global(.trakt-user-avatar) {
      width: 100%;
      height: 100%;
    }

    & + & {
      margin-inline-start: calc(-1 * var(--ni-8));
    }
  }

  .social-scroller {
    display: flex;
    gap: var(--ni-10);

    margin: 0;
    padding: 0 var(--layout-distance-side);
    margin-inline: calc(-1 * var(--layout-distance-side));
    list-style: none;

    overflow-x: auto;
    scroll-snap-type: x proximity;
    scroll-padding-inline: var(--layout-distance-side);
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }
  }

  .social-card {
    display: flex;
    flex: none;
    flex-direction: column;
    align-items: center;
    gap: var(--ni-2);

    width: var(--ni-104);
    min-width: 0;

    text-align: center;
    scroll-snap-align: start;

    span {
      max-width: 100%;
    }
  }

  .social-card-avatar {
    display: flex;
    margin-bottom: var(--ni-6);

    border-radius: 50%;

    :global(.trakt-user-avatar) {
      width: var(--ni-56);
      height: var(--ni-56);
    }
  }

  .is-live .social-card-avatar {
    box-shadow:
      0 0 0 var(--ni-2) var(--color-background),
      0 0 0 var(--ni-4) var(--color-watching-live);
  }

  .social-card-name {
    font-size: var(--font-size-text);
    font-weight: 700;
    line-height: var(--ni-20);
    color: var(--color-text-primary);
  }

  .social-card-rating {
    display: flex;
    justify-content: center;

    :global(.trakt-user-rating) {
      gap: var(--ni-2);
      color: var(--color-text-primary);
    }

    :global(.trakt-user-rating span) {
      font-size: 1.0625rem;
      font-weight: 800;
      line-height: var(--ni-20);
    }
  }

  .social-card-unrated,
  .social-card-watchlisted,
  .social-card-shared,
  .social-card-plays,
  .social-card-when,
  .social-card-live {
    font-size: var(--ni-11);
    line-height: var(--ni-16);
  }

  .social-card-unrated {
    font-size: var(--ni-12);
    font-weight: 600;
    line-height: var(--ni-20);
    color: var(--color-text-quiet);
  }

  .social-card-watchlisted,
  .social-card-shared {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--ni-4);

    font-size: var(--ni-12);
    font-weight: 600;
    line-height: var(--ni-20);
    color: var(--color-text-secondary);

    :global(svg) {
      width: var(--ni-12);
      height: var(--ni-12);
    }
  }

  .social-card-plays {
    color: var(--color-text-quiet);
  }

  .social-card-when {
    color: var(--color-text-quiet);
    opacity: 0.85;
  }

  .social-card-live {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--ni-4);

    font-weight: 600;
    color: var(--color-watching-chip-text);
  }

  .social-card-more {
    justify-content: center;
    align-self: stretch;

    :global(a) {
      display: flex;
      align-items: center;
      justify-content: center;

      min-height: var(--ni-44);
      padding-inline: var(--ni-8);
    }
  }

  .social-more-count {
    font-size: var(--font-size-text);
    font-weight: 700;
    color: var(--color-text-secondary);
  }
</style>
