<script lang="ts">
  import RatingIcon from "$lib/components/icons/RatingIcon.svelte";
  import ClampedText from "$lib/components/text/ClampedText.svelte";
  import { getLocale } from "$lib/features/i18n";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { Season } from "$lib/requests/models/Season";
  import type { ShowEntry } from "$lib/requests/models/ShowEntry.ts";
  import DrawerTabTitle from "$lib/sections/summary/components/_internal/DrawerTabTitle.svelte";
  import { useIsRevampedSummaryHeader } from "$lib/sections/summary/components/media/header/useIsRevampedSummaryHeader.ts";
  import RateNow from "$lib/sections/summary/components/rating/RateNow.svelte";
  import RatingBadge from "$lib/sections/summary/components/rating/RatingBadge.svelte";
  import { toTraktRating } from "$lib/utils/formatting/number/toTraktRating.ts";

  type SeasonInfoSectionProps = {
    season: Season;
    show: ShowEntry;
  };

  const { season, show }: SeasonInfoSectionProps = $props();

  const isRevampedHeader = useIsRevampedSummaryHeader();

  const traktRating = $derived(
    season.rating != null
      ? toTraktRating(season.rating, getLocale())
      : undefined,
  );
</script>

{#snippet communityRating()}
  {#if traktRating}
    <div class="season-rating">
      <RatingIcon style="rated" />
      <p class="bold">{traktRating}</p>
    </div>
  {/if}
{/snippet}

{#snippet ratings()}
  {@render communityRating()}
  <!-- The episode drawer's mark: one empty star until rated, your score
       after, the stars in a popover above it. -->
  <RatingBadge target={{ type: "season", media: season, show }} />
{/snippet}

<div class="season-info-section" class:is-revamped={$isRevampedHeader}>
  {#if $isRevampedHeader}
    <!-- The score and the mark ride the label's row, so the overview starts
         straight under its title instead of under a row of two glyphs. -->
    <DrawerTabTitle
      title={m.section_title_seasons_overview()}
      actions={ratings}
    />
  {:else}
    <DrawerTabTitle title={m.section_title_seasons_overview()} />
    <div class="season-rating-row">
      {@render communityRating()}
      <RateNow type="season" media={season} {show} />
    </div>
  {/if}

  {#if season.overview}
    <ClampedText
      label={m.button_label_expand_media_overview({ title: show.title })}
      lineCount={6}
    >
      {season.overview}
    </ClampedText>
  {/if}
</div>

<style lang="scss">
  .season-info-section {
    display: flex;
    flex-direction: column;
    gap: var(--gap-s);

    /* Revamped: the overview reads from the start edge at a book's measure,
       and the expand chip sits under the text instead of off its last line. */
    &.is-revamped {
      :global(.drawer-tab-title) {
        gap: var(--gap-m);
      }

      :global(.drawer-tab-title-actions) {
        gap: var(--gap-s);
      }

      :global(.trakt-clamped-text) {
        flex-direction: column;
        align-items: flex-start;
        max-inline-size: 42rem;
      }
    }
  }

  .season-rating-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: var(--gap-m);
    min-height: var(--ni-40);

    :global(.trakt-rate-now) {
      margin-inline-start: auto;
    }
  }

  .season-rating {
    display: flex;
    align-items: center;
    gap: var(--gap-xs);

    :global(svg) {
      height: var(--font-size-text);
      width: auto;
    }
  }
</style>
