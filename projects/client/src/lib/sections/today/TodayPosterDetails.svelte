<script lang="ts">
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import RealityTierPill from "$lib/sections/components/reality-check/RealityTierPill.svelte";
  import RealityTierPillSkeleton from "$lib/sections/components/reality-check/RealityTierPillSkeleton.svelte";
  import SentimentIcon from "$lib/components/icons/SentimentIcon.svelte";
  import RatingList from "$lib/components/summary/RatingList.svelte";
  import { clampItemsToFit } from "$lib/components/text/clampItemsToFit.ts";
  import { lineClamp } from "$lib/components/text/lineClamp.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import MatchProfile from "$lib/sections/summary/components/sentiment/MatchProfile.svelte";
  import MatchProfileSkeleton from "$lib/sections/summary/components/sentiment/MatchProfileSkeleton.svelte";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import { stripMarkdownLinks } from "$lib/utils/markdown/stripMarkdownLinks.ts";
  import { toSentimentAspects } from "$lib/utils/sentiment/toSentimentAspects.ts";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import CaretRightIcon from "$lib/components/icons/CaretRightIcon.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import type { TodayPosterDetailsProps } from "./TodayPosterDetailsProps.ts";
  import { useTodayDetails } from "./useTodayDetails.ts";
  import { toMediaMeta } from "./_internal/toMediaMeta.ts";
  import TodaySentimentVerdict from "./_internal/TodaySentimentVerdict.svelte";
  import TodayPosterMatch from "./_internal/TodayPosterMatch.svelte";

  const ASPECTS_LIMIT = 4;

  const {
    media,
    kicker = null,
    onOpenMedia,
  }: TodayPosterDetailsProps = $props();

  const { ratings, isRatingsLoading, sentiment, realityCheck } =
    useTodayDetails(fromRune(() => media));

  const meta = $derived(toMediaMeta(media));

  const selected = $derived(
    $sentiment &&
      $sentiment.aspect.pros.length + $sentiment.aspect.cons.length > 0
      ? toSentimentAspects({
          pros: $sentiment.aspect.pros,
          cons: $sentiment.aspect.cons,
          limit: ASPECTS_LIMIT,
        })
      : null,
  );
  const verdict = $derived(selected?.verdict ?? null);
  const aspects = $derived(
    selected
      ? [
          { key: "good" as const, items: selected.pros },
          { key: "bad" as const, items: selected.cons },
        ].filter((aspect) => aspect.items.length > 0)
      : [],
  );
  const aspectItems = $derived(
    aspects.flatMap((aspect) =>
      aspect.items.map((text, index) => ({
        key: `${aspect.key}-${index}`,
        sentiment: aspect.key,
        text,
        isGroupStart: index === 0,
      })),
    ),
  );
</script>

<div class="trakt-today-poster-details">
  <div class="details-header">
    <CrossOriginImage src={media.cover.url.medium} alt="" />
    <div class="details-heading">
      {#if kicker}
        <p class="tag uppercase bold ellipsis details-kicker">{kicker}</p>
      {/if}
      {#if onOpenMedia}
        <Link
          href={UrlBuilder.media(media.type, media.slug)}
          underline="none"
          onclick={onOpenMedia}
        >
          <span class="details-title-link">
            <h3 class="ellipsis">{media.title}</h3>
            <CaretRightIcon />
          </span>
        </Link>
      {:else}
        <h3 class="ellipsis">{media.title}</h3>
      {/if}
      <p class="small secondary ellipsis">{meta}</p>
    </div>
  </div>

  <div class="details-body">
    <div class="details-ratings">
      {#if $ratings}
        <RatingList
          ratings={$ratings}
          entry={media}
          isLoading={$isRatingsLoading}
        />
      {:else if $isRatingsLoading}
        <Skeleton height="var(--details-ratings-height)" />
      {/if}
    </div>

    {#if media.overview}
      <p class="small details-overview" use:lineClamp={{ lines: 5 }}>
        {media.overview}
      </p>
    {/if}

    {#if $sentiment}
      <div class="details-sentiment">
        <div class="details-sentiment-header">
          <p class="tag uppercase bold details-kicker">
            {m.header_community_sentiment()}
          </p>
          {#if verdict}
            <TodaySentimentVerdict {verdict} />
          {/if}
        </div>
        <div
          class="details-sentiment-items"
          use:clampItemsToFit={[$sentiment.highlight, aspectItems]}
        >
          <div class="details-highlight">
            <p class="small">{stripMarkdownLinks($sentiment.highlight)}</p>
          </div>

          {#each aspectItems as item (item.key)}
            <div
              class="details-aspect"
              data-sentiment={item.sentiment}
              class:is-group-start={item.isGroupStart}
            >
              <p class="small capitalize ellipsis">{item.text}</p>
              {#if item.isGroupStart}
                <SentimentIcon sentiment={item.sentiment} />
              {/if}
            </div>
          {/each}
        </div>
      </div>
    {/if}

    {#if $realityCheck !== null}
      <div class="details-reality-check">
        <p class="tag uppercase bold details-kicker">
          {m.header_reality_check()}
        </p>
        {#if $realityCheck}
          <RealityTierPill tier={$realityCheck.verdict} variant="compact" />
        {:else}
          <RealityTierPillSkeleton variant="compact" />
        {/if}
      </div>
    {/if}

    <RenderFor audience="vip">
      <TodayPosterMatch {media}>
        {#snippet content(match)}
          <div class="details-match">
            <p class="tag uppercase bold details-kicker">{m.header_match()}</p>
            {#if match}
              <MatchProfile {...match} {media} size="small" />
            {:else}
              <MatchProfileSkeleton size="small" />
            {/if}
          </div>
        {/snippet}
      </TodayPosterMatch>
    </RenderFor>
  </div>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-today-poster-details {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;

    height: var(--height-poster-details, 100%);
    overflow: hidden;

    .details-header {
      position: relative;
      flex: 0 1000 var(--height-poster-details-cover, max(var(--ni-120), 35%));
      min-height: var(--ni-120);

      :global(img) {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      &::after {
        content: "";
        position: absolute;
        inset: 0;
        background: linear-gradient(
          180deg,
          transparent 30%,
          var(--color-card-background) 100%
        );
      }
    }

    .details-heading {
      position: absolute;
      inset-inline: var(--gap-m);
      bottom: var(--gap-xs);
      z-index: var(--layer-raised);

      display: flex;
      flex-direction: column;
      gap: var(--gap-xxs);

      h3 {
        margin: 0;
      }

      :global(.trakt-link) {
        pointer-events: auto;
        min-width: 0;
      }
    }

    .details-title-link {
      display: flex;
      align-items: center;
      gap: var(--gap-xxs);
      min-width: 0;

      :global(svg) {
        flex-shrink: 0;
        width: var(--ni-14);
        height: var(--ni-14);
      }
    }

    .details-body {
      --details-gap: var(--gap-m);
      --details-divider-gap: var(--gap-m);

      display: flex;
      flex-direction: column;
      gap: var(--details-gap);
      flex: 1 1 auto;
      min-height: 0;

      padding: var(--gap-s) var(--gap-m) var(--gap-m);

      @include for-mobile {
        --details-gap: var(--gap-xs);
        --details-divider-gap: var(--gap-s);
      }
    }

    .details-ratings {
      --details-ratings-height: var(--ni-32);

      min-height: var(--details-ratings-height);

      @include for-mobile {
        --details-ratings-height: var(--ni-24);
      }
    }

    .details-match,
    .details-sentiment,
    .details-reality-check {
      position: relative;

      margin-top: calc(var(--details-divider-gap) - var(--details-gap));
      padding-top: var(--details-divider-gap);

      &::before {
        @include fading-divider(var(--ni-2));
      }
    }

    .details-ratings,
    .details-overview,
    .details-match,
    .details-reality-check,
    .details-sentiment-header {
      flex-shrink: 0;
    }

    .details-sentiment {
      display: flex;
      flex-direction: column;
      gap: var(--gap-xs);
      min-height: 0;
      overflow: hidden;
    }

    .details-match {
      display: flex;
      flex-direction: column;
      gap: var(--gap-xs);
    }

    .details-reality-check {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--gap-xs);

      min-height: var(--ni-24);
    }

    .details-sentiment-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--gap-xs);
    }

    .details-kicker {
      color: var(--color-text-emphasis);
    }

    .details-sentiment-items {
      display: flex;
      flex-direction: column;
      gap: var(--gap-xxs);
      min-height: 0;
      overflow: hidden;
    }

    .details-highlight {
      p {
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 3;
        line-clamp: 3;
        overflow: hidden;
      }
    }

    .details-aspect {
      display: grid;
      grid-template-columns: var(--ni-16) minmax(0, 1fr);
      column-gap: var(--gap-xs);
      align-items: center;

      color: var(--color-sentiment-good);

      &[data-sentiment="bad"] {
        color: var(--color-sentiment-bad);
      }

      &.is-group-start {
        margin-top: var(--gap-xxs);
      }

      p {
        grid-column: 2;
        grid-row: 1;
        color: var(--color-text-primary);
      }

      :global(svg) {
        grid-column: 1;
        grid-row: 1;
        width: var(--ni-16);
        height: var(--ni-16);
      }
    }
  }
</style>
