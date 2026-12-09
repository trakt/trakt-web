<script lang="ts">
  import CaretRightIcon from "$lib/components/icons/CaretRightIcon.svelte";
  import IMDBIcon from "$lib/components/icons/IMDBIcon.svelte";
  import { getLocale } from "$lib/features/i18n";
  import type { EpisodeEntry } from "$lib/requests/models/EpisodeEntry";
  import type { MediaEntry } from "$lib/requests/models/MediaEntry";
  import type { MediaRating } from "$lib/requests/models/MediaRating";
  import { toIMDBRating } from "$lib/utils/formatting/number/toIMDBRating";
  import { toLetterboxdRating } from "$lib/utils/formatting/number/toLetterboxdRating";
  import {
    toRottenAudienceRating,
    toRottenCriticRating,
    toRottenPercentage,
  } from "$lib/utils/formatting/number/toRottenTomatoRating";
  import { toTraktRating } from "$lib/utils/formatting/number/toTraktRating";
  import { toVotesBasedRating } from "$lib/utils/formatting/number/toVotesBasedRating";
  import ActionButton from "../buttons/ActionButton.svelte";
  import LetterboxdIcon from "../icons/LetterboxdIcon.svelte";
  import MALIcon from "../icons/MALIcon.svelte";
  import PopcornIcon from "../icons/PopcornIcon.svelte";
  import RatingIcon from "../icons/RatingIcon.svelte";
  import RottenIcon from "../icons/RottenIcon.svelte";
  import TMDBIcon from "../icons/TMDBIcon.svelte";
  import type { Snippet } from "svelte";
  import type { RatingIntl } from "./RatingIntl";
  import { RatingIntlProvider } from "./RatingIntlProvider";
  import RatingItem from "./RatingItem.svelte";
  import { getDisplayableRatings } from "./_internal/getDisplayableRatings";

  type TraktRatingDrilldown = {
    href: string;
    noscroll: boolean;
    replacestate: boolean;
  };

  type RatingListProps = {
    i18n?: RatingIntl;
    ratings: MediaRating;
    entry: MediaEntry | EpisodeEntry;
    drilldown?: TraktRatingDrilldown;
    onDrilldown?: () => void;
    variant?: "summary" | "breakdown";
    isLoading?: boolean;
    trailing?: Snippet;
  };

  const {
    i18n = RatingIntlProvider,
    ratings,
    entry,
    drilldown,
    onDrilldown,
    variant = "summary",
    isLoading = false,
    trailing,
  }: RatingListProps = $props();

  const { trakt, imdb, tmdb, rotten, mal, letterboxd } = $derived(
    getDisplayableRatings({ ratings, entry }),
  );

  const isBreakdown = $derived(variant === "breakdown");
  const isDrilldown = $derived(drilldown != null || onDrilldown != null);

  const itemProps = $derived({
    isLoading,
    variant: isBreakdown ? ("tile" as const) : ("row" as const),
  });

  const isMediaEntry = $derived(
    entry.type === "show" || entry.type === "movie",
  );

  const showLetterboxd = $derived(
    isBreakdown && entry.type === "movie" && letterboxd?.rating != null,
  );

  const isAnime = $derived(isMediaEntry && entry.genres.includes("anime"));
  const showMal = $derived(mal?.rating != null || (isLoading && isAnime));

  const showTmdb = $derived(isBreakdown && tmdb?.rating != null);
</script>

{#snippet sources()}
  {#if !isBreakdown}
    <RatingItem
      rating={trakt?.rating && toTraktRating(trakt.rating, getLocale())}
      {...itemProps}
      caption={i18n.votesLabel(trakt?.votes ?? 0)}
    >
      <RatingIcon style={toVotesBasedRating(trakt?.votes)} />
    </RatingItem>
  {/if}

  <RatingItem
    rating={imdb?.rating && toIMDBRating(imdb.rating, getLocale())}
    url={imdb?.url}
    {...itemProps}
    caption={i18n.votesLabel(imdb?.votes ?? 0)}
  >
    <IMDBIcon style={toVotesBasedRating(imdb?.votes)} />
  </RatingItem>

  {#if showMal}
    <RatingItem
      rating={mal?.rating != null
      ? toIMDBRating(mal.rating, getLocale())
      : undefined}
      url={mal?.url}
      {...itemProps}
      caption={i18n.votesLabel(mal?.votes ?? 0)}
    >
      <MALIcon style={toVotesBasedRating(mal?.votes ?? undefined)} />
    </RatingItem>
  {/if}

  {#if isMediaEntry}
    <RatingItem
      rating={toRottenPercentage(rotten?.critic)}
      url={rotten?.url}
      {...itemProps}
      caption={toRottenCriticRating(rotten?.critic ?? 0)}
    >
      <RottenIcon style={toRottenCriticRating(rotten?.critic)} />
    </RatingItem>

    <RatingItem
      rating={toRottenPercentage(rotten?.audience)}
      url={rotten?.url}
      {...itemProps}
      caption={toRottenAudienceRating(rotten?.audience ?? 0)}
    >
      <PopcornIcon style={toRottenAudienceRating(rotten?.audience)} />
    </RatingItem>
  {/if}

  {#if showLetterboxd && letterboxd}
    <RatingItem
      rating={toLetterboxdRating(letterboxd.rating, getLocale())}
      url={letterboxd.url}
      {...itemProps}
      caption={i18n.votesLabel(letterboxd.votes ?? 0)}
    >
      <LetterboxdIcon style={toVotesBasedRating(letterboxd.votes ?? undefined)} />
    </RatingItem>
  {/if}

  {#if showTmdb && tmdb}
    <RatingItem
      rating={toIMDBRating(tmdb.rating, getLocale())}
      url={tmdb.url}
      {...itemProps}
      caption={i18n.votesLabel(tmdb.votes ?? 0)}
    >
      <TMDBIcon />
    </RatingItem>
  {/if}
{/snippet}

<div class="trakt-summary-ratings" data-variant={itemProps.variant}>
  {#if isDrilldown}
    <ActionButton
      classList="ratings-drilldown"
      onclick={onDrilldown}
      href={drilldown?.href}
      noscroll={drilldown?.noscroll}
      replacestate={drilldown?.replacestate}
      label={i18n.viewBreakdownLabel()}
      style="ghost"
      tooltip={false}
    >
      {@render sources()}
      <CaretRightIcon />
    </ActionButton>
  {:else}
    {@render sources()}
  {/if}

  {@render trailing?.()}
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-summary-ratings,
  .trakt-summary-ratings :global(.ratings-drilldown) {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--gap-s);
  }

  .trakt-summary-ratings {
    :global(.trakt-summary-meta-info) & {
      justify-content: center;
    }

    :global(rating) {
      flex: 0 0 auto;
    }

    /* The stats drawers' bento: two columns, an odd figure out spans the row. */
    &[data-variant="tile"] {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: var(--ni-8);

      :global(rating) {
        flex: initial;
      }

      :global(rating:last-child:nth-child(odd)) {
        grid-column: 1 / -1;
      }
    }

    &[data-variant="row"] {
      :global(.ratings-drilldown) {
        width: auto;
        height: auto;
        min-height: var(--ni-28);

        flex-shrink: 1;

        padding-inline: var(--ni-8);
        margin-inline: var(--ni-neg-8);

        > :global(svg) {
          height: var(--font-size-text);
          width: auto;
        }
      }

      :global(.ratings-drilldown:active) {
        transform: scale(0.98);
      }
    }
  }
</style>
