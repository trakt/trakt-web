<script lang="ts">
  import CaretRightIcon from "$lib/components/icons/CaretRightIcon.svelte";
  import FavoriteIcon from "$lib/components/icons/FavoriteIcon.svelte";
  import RatingIcon from "$lib/components/icons/RatingIcon.svelte";
  import TrackIcon from "$lib/components/icons/TrackIcon.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import { useIsMe } from "$lib/features/auth/stores/useIsMe";
  import { useUser } from "$lib/features/auth/stores/useUser";
  import { languageTag } from "$lib/features/i18n";
  import * as m from "$lib/features/i18n/messages.ts";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import { useFavoritesList } from "$lib/sections/lists/stores/useFavoritesList.ts";
  import { toHumanDuration } from "$lib/utils/formatting/date/toHumanDuration";
  import { toHumanLongDate } from "$lib/utils/formatting/date/toHumanLongDate";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import type { DisplayableProfileProps } from "../DisplayableProfileProps.ts";
  import { toFaveFacts } from "./_internal/toFaveFacts.ts";

  const NEW_FAVES_COUNT = 3;

  type NewFavesListProps = Pick<DisplayableProfileProps, "slug"> & {
    highlighted?: string;
  };

  const { slug, highlighted }: NewFavesListProps = $props();

  const { isMe } = $derived(useIsMe(slug));
  const { history, ratings } = useUser();
  const { list, isLoading } = $derived(
    useFavoritesList({ slug, limit: NEW_FAVES_COUNT }),
  );

  const faves = $derived(
    $list.slice(0, NEW_FAVES_COUNT).map((entry) => {
      const locale = languageTag();
      const { item } = entry;
      const isMovie = item.type === "movie";

      // Watched dates come from the viewer's history, so they only describe
      // the profile owner on your own profile. Ratings are labelled as yours.
      const watched = isMovie
        ? $history?.movies.get(item.id)
        : $history?.shows.get(item.id);
      const rated = isMovie
        ? $ratings?.movies.get(item.id)
        : $ratings?.shows.get(item.id);

      const meta = [
        isMovie
          ? m.translated_value_type_movie()
          : m.translated_value_type_show(),
        item.year ? String(item.year) : null,
        isMovie && item.runtime
          ? toHumanDuration({ minutes: item.runtime }, locale)
          : null,
      ].filter(Boolean);

      return {
        key: entry.key,
        title: item.title,
        poster: item.poster.url.thumb,
        href: UrlBuilder.media(item.type, item.slug),
        meta: meta.join(" · "),
        facts: toFaveFacts({
          favoritedOn: toHumanLongDate(entry.favoritedAt, locale),
          watchedOn: $isMe && watched?.watchedAt
            ? toHumanLongDate(watched.watchedAt, locale)
            : null,
          rating: rated
            ? m.text_fave_fact_rating({ rating: rated.rating })
            : null,
          labels: {
            favorited: m.text_fave_fact_favorited(),
            watched: m.tag_text_watched(),
            yourRating: m.text_fave_fact_your_rating(),
          },
        }),
      };
    }),
  );
</script>

<div class="trakt-new-faves-list" aria-busy={$isLoading}>
  {#each faves as fave (fave.key)}
    <article
      class="new-fave-item"
      class:is-highlighted={fave.key === highlighted}
    >
      <Link href={fave.href} color="inherit" label={fave.title}>
        <span class="new-fave-poster">
          <CrossOriginImage src={fave.poster} alt="" />
        </span>
      </Link>

      <div class="new-fave-body">
        <div class="new-fave-heading">
          <Link href={fave.href} color="inherit">
            <span class="new-fave-title ellipsis">{fave.title}</span>
          </Link>
          <span class="new-fave-meta">{fave.meta}</span>
        </div>

        <ul class="new-fave-facts">
          {#each fave.facts as fact (fact.kind)}
            <li class="new-fave-fact" data-kind={fact.kind}>
              <!-- The app's own icons: the Favorite button's heart, the
                   watched check from posters, the user rating star. -->
              <span class="new-fave-fact-icon" aria-hidden="true">
                {#if fact.kind === "favorited"}
                  <FavoriteIcon state="filled" size="small" />
                {:else if fact.kind === "watched"}
                  <TrackIcon state="watched" />
                {:else}
                  <RatingIcon style="rated" variant="user" />
                {/if}
              </span>
              <span class="new-fave-fact-text">
                <span class="new-fave-fact-lead">{fact.lead}</span>
                {fact.detail}
              </span>
            </li>
          {/each}
        </ul>
      </div>
    </article>
  {/each}

  <Link href={UrlBuilder.profile.favorites(slug)} color="inherit">
    <span class="new-faves-all">
      <span class="new-faves-all-icon" aria-hidden="true">
        <FavoriteIcon state="open" size="small" />
      </span>
      <span class="new-faves-all-text">{m.link_text_view_all_favorites()}</span>
      <CaretRightIcon />
    </span>
  </Link>
</div>


<style lang="scss">
  .trakt-new-faves-list {
    --font-size-fave-title: var(--ni-16);
    --font-size-fave-fact: calc(var(--ni-12) + var(--ni-1));
    --font-size-fave-link: calc(var(--ni-14) + var(--ni-1));
    --dark-share: var(--profile-tier-kicker-dark-share);
    --fave-accent: color-mix(
      in oklch,
      var(--purple-300) var(--dark-share),
      var(--purple-600)
    );

    display: flex;
    flex-direction: column;
    gap: var(--gap-xs);

    :global(.trakt-link) {
      text-decoration: none;
    }
  }

  .new-fave-item {
    display: grid;
    grid-template-columns: var(--ni-72) minmax(0, 1fr);
    column-gap: var(--gap-m);

    padding: var(--ni-14);
    border-radius: var(--border-radius-l);
    background: color-mix(in srgb, var(--color-foreground) 3%, transparent);

    &.is-highlighted {
      background: color-mix(
        in srgb,
        var(--purple-500) 12%,
        color-mix(in srgb, var(--color-foreground) 3%, transparent)
      );
      box-shadow: inset 0 0 0 var(--ni-1)
        color-mix(in srgb, var(--purple-400) 45%, transparent);
    }
  }

  .new-fave-poster {
    display: block;

    inline-size: var(--ni-72);
    aspect-ratio: 2 / 3;

    border-radius: var(--border-radius-s);
    overflow: hidden;
    box-shadow: 0 0 0 var(--ni-1)
      color-mix(in srgb, var(--color-foreground) 10%, transparent);

    :global(img) {
      display: block;
      inline-size: 100%;
      block-size: 100%;
      object-fit: cover;
    }
  }

  .new-fave-body {
    min-inline-size: 0;

    display: flex;
    flex-direction: column;
    gap: var(--ni-10);
  }

  .new-fave-heading {
    display: flex;
    flex-direction: column;
    gap: var(--ni-2);
    min-inline-size: 0;
  }

  .new-fave-title {
    display: block;

    font-size: var(--font-size-fave-title);
    font-weight: 700;
    color: var(--color-text-primary);
  }

  .new-fave-meta {
    font-size: var(--font-size-text-small);
    color: var(--color-text-secondary);
    white-space: nowrap;
  }

  .new-fave-facts {
    margin: 0;
    padding: 0;
    list-style: none;

    display: flex;
    flex-direction: column;
    gap: calc(var(--ni-6) + var(--ni-1));
  }

  .new-fave-fact {
    display: grid;
    grid-template-columns: var(--ni-16) minmax(0, 1fr);
    column-gap: var(--gap-xs);
    align-items: start;
  }

  .new-fave-fact-icon {
    --icon-color: var(--color-text-primary);

    display: flex;
    margin-block-start: var(--ni-1);
    color: var(--color-text-primary);

    :global(svg) {
      width: var(--ni-16);
      height: var(--ni-16);
    }

    [data-kind="favorited"] & {
      --icon-color: var(--color-background-red);
    }
  }

  .new-fave-fact-text {
    min-inline-size: 0;

    font-size: var(--font-size-fave-fact);
    line-height: calc(var(--ni-16) + var(--ni-1));
    color: var(--color-text-secondary);
    text-wrap: pretty;
  }

  .new-fave-fact-lead {
    font-size: inherit;
    font-weight: 700;
    color: var(--color-text-primary);
  }

  .new-faves-all {
    margin-block-start: var(--gap-xs);

    display: flex;
    align-items: center;
    gap: var(--ni-14);

    padding-block: var(--ni-12);
    padding-inline: var(--ni-12) var(--ni-16);
    border-radius: var(--border-radius-l);

    background: color-mix(in srgb, var(--color-foreground) 4%, transparent);
    color: var(--color-text-primary);
    transition: background-color var(--transition-increment) ease;

    &:hover {
      background: color-mix(in srgb, var(--color-foreground) 8%, transparent);
    }
  }

  .new-faves-all-icon {
    flex: none;

    display: flex;
    align-items: center;
    justify-content: center;

    inline-size: var(--ni-40);
    block-size: var(--ni-40);
    border-radius: 50%;

    background: color-mix(in srgb, var(--purple-500) 22%, transparent);
    color: var(--fave-accent);
  }

  .new-faves-all-text {
    flex: 1;

    font-size: var(--font-size-fave-link);
    font-weight: 700;
  }
</style>
