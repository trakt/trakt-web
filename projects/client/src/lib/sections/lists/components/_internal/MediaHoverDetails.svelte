<script lang="ts">
  import { TagIntlProvider } from "$lib/components/media/tags/TagIntlProvider";
  import { GenreIntlProvider } from "$lib/components/summary/GenreIntlProvider";
  import SummaryCardRating from "../SummaryCardRating.svelte";
  import type { MediaHoverCardProps } from "./MediaHoverCardProps.ts";

  type MediaHoverDetailsProps = Omit<MediaHoverCardProps, "children"> & {
    isRevealed: boolean;
    isMounted: boolean;
    reserve?: number;
    isCompact?: boolean;
  };

  const {
    media,
    title,
    subtitle,
    bottomTag,
    runtime,
    ratingTag,
    hasRating = true,
    hasOverview = true,
    isRevealed,
    isMounted,
    reserve,
    isCompact = false,
  }: MediaHoverDetailsProps = $props();

  const hasDistinctOriginalTitle = $derived(
    title && media.originalTitle
      ? title.toLowerCase() !== media.originalTitle.toLowerCase()
      : false,
  );

  const duration = $derived(
    runtime ?? (media.type === "movie" ? media.runtime : undefined),
  );
  const network = $derived(
    !duration && "network" in media ? media.network : undefined,
  );

  const facts = $derived(
    [
      media.year?.toString(),
      media.certification,
      duration ? TagIntlProvider.toDuration(duration) : undefined,
    ].filter((fact): fact is string => !!fact),
  );

  const genres = $derived(
    media.genres.slice(0, 2).map(GenreIntlProvider.genre).join(", "),
  );
  const tagline = $derived(media.tagline.trim());
  const overview = $derived(hasOverview ? media.overview.trim() : "");
</script>

<div
  class="hover-veil"
  class:is-revealed={isRevealed}
  class:is-stacked={reserve != null}
  class:is-compact={isCompact}
  style:--hover-veil-tone={media.colors?.[1]}
  style:--hover-veil-reserve={`${reserve ?? 0}px`}
  aria-hidden={!isRevealed}
>
  <div class="hover-veil-scrim"></div>

  {#if isMounted}
    <div class="hover-veil-room">
      <div class="hover-veil-content">
        <div class="hover-veil-group" style="--hover-veil-step: 0">
          {#if title}
            <p class="hover-veil-title">{title}</p>
          {/if}

          {#if subtitle}
            <p class="hover-veil-line">
              <bdi dir="ltr">{subtitle}</bdi>
            </p>
          {:else if hasDistinctOriginalTitle}
            <p class="hover-veil-line hover-veil-original">
              ({media.originalTitle})
            </p>
          {/if}

          {#if facts.length > 0 || network}
            <p class="hover-veil-line ellipsis">
              {facts.join(" · ")}{#if network}<span class="hover-veil-network"
                  >{facts.length > 0 ? " · " : ""}{network}</span
                >{/if}
            </p>
          {/if}

          {#if genres}
            <p class="hover-veil-line hover-veil-genres ellipsis">{genres}</p>
          {/if}
        </div>

        {#if tagline || overview}
          <div class="hover-veil-group" style="--hover-veil-step: 1">
            {#if tagline}
              <p class="hover-veil-tagline">{tagline}</p>
            {/if}

            {#if overview}
              <p class="hover-veil-overview">{overview}</p>
            {/if}
          </div>
        {/if}

        {#if ratingTag || hasRating || bottomTag}
          <div
            class="hover-veil-group hover-veil-rating"
            style="--hover-veil-step: 2"
          >
            {#if ratingTag || hasRating}
              <div class="hover-veil-bottom">
                {@render ratingTag?.()}
                {#if hasRating}
                  <SummaryCardRating item={media} />
                {/if}
              </div>
            {/if}

            {#if bottomTag}
              {@render bottomTag()}
            {/if}
          </div>
        {/if}
      </div>
    </div>
  {/if}
</div>

<style>
  .hover-veil {
    --hover-veil-ease: cubic-bezier(0.2, 0.8, 0.2, 1);
    --hover-veil-base: color-mix(
      in oklab,
      var(--hover-veil-tone, var(--shade-940)) 72%,
      var(--shade-1000)
    );
    --hover-veil-muted: color-mix(
      in srgb,
      var(--color-overlay-foreground) 78%,
      transparent
    );

    position: absolute;
    inset: 0;
    z-index: var(--layer-raised);

    border-radius: var(--border-radius-m);
    overflow: hidden;
    pointer-events: none;

    color: var(--color-overlay-foreground);
  }

  .hover-veil-scrim {
    position: absolute;
    inset: 0;

    background: linear-gradient(
      to top,
      var(--hover-veil-base) 0%,
      color-mix(in oklab, var(--hover-veil-base) 94%, transparent) 58%,
      color-mix(in oklab, var(--hover-veil-base) 55%, transparent) 82%,
      transparent 100%
    );

    opacity: 0;
    transform: translateY(18%);
    transition:
      opacity 120ms var(--hover-veil-ease),
      transform 120ms var(--hover-veil-ease);

    .is-stacked & {
      background: linear-gradient(
        to top,
        var(--hover-veil-base) 0%,
        color-mix(in oklab, var(--hover-veil-base) 94%, transparent) 64%,
        color-mix(in oklab, var(--hover-veil-base) 72%, transparent) 86%,
        color-mix(in oklab, var(--hover-veil-base) 40%, transparent) 100%
      );
    }

    .is-revealed & {
      opacity: 1;
      transform: none;
      transition-duration: 220ms, 260ms;
    }
  }

  .hover-veil-room {
    position: absolute;
    inset: 0;
    inset-block-end: var(--hover-veil-reserve);

    container-type: size;
  }

  .hover-veil-content {
    position: absolute;
    inset: 0;

    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    gap: var(--gap-xs);

    box-sizing: border-box;
    padding: var(--ni-12);

    .is-stacked & {
      padding-block-end: var(--ni-2);
    }
  }

  .hover-veil-group {
    display: flex;
    flex-direction: column;
    gap: var(--ni-2);

    min-height: 0;

    opacity: 0;
    transform: translateY(var(--ni-8));
    transition:
      opacity 90ms var(--hover-veil-ease),
      transform 90ms var(--hover-veil-ease);

    .is-revealed & {
      opacity: 1;
      transform: none;
      transition-duration: 200ms, 240ms;
      transition-delay: calc(40ms + var(--hover-veil-step) * 30ms);
    }
  }

  .hover-veil-title,
  .hover-veil-tagline,
  .hover-veil-overview {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    line-clamp: 2;
    -webkit-line-clamp: 2;
    overflow: hidden;
  }

  .hover-veil-title {
    font-size: var(--font-size-text);
    font-weight: 600;
    line-height: 1.2;
  }

  .hover-veil-line {
    font-size: var(--font-size-text-small);
    line-height: 1.35;
    color: var(--hover-veil-muted);
  }

  .hover-veil-tagline {
    font-size: var(--font-size-text-small);
    font-weight: 600;
    line-height: 1.3;
  }

  .hover-veil-overview {
    font-size: var(--font-size-text-small);
    line-height: 1.4;
    color: var(--hover-veil-muted);

    line-clamp: 4;
    -webkit-line-clamp: 4;
  }

  .is-compact {
    .hover-veil-scrim {
      background: linear-gradient(
        to top,
        var(--hover-veil-base) 0%,
        color-mix(in oklab, var(--hover-veil-base) 90%, transparent) 38%,
        color-mix(in oklab, var(--hover-veil-base) 40%, transparent) 58%,
        transparent 74%
      );
    }

    .hover-veil-title,
    .hover-veil-original,
    .hover-veil-genres,
    .hover-veil-tagline {
      display: none;
    }
  }

  .hover-veil-bottom {
    display: flex;
    align-items: center;
    gap: var(--gap-xs);

    :global(.trakt-summary-card-rating) {
      margin-inline-start: auto;
    }
  }

  .hover-veil-network {
    font-size: inherit;
    color: inherit;
  }

  @container (width < 150px) {
    .hover-veil-tagline,
    .hover-veil-network {
      display: none;
    }

    .hover-veil-overview {
      line-clamp: 3;
      -webkit-line-clamp: 3;
    }
  }

  @container (height < 230px) {
    .hover-veil-tagline {
      display: none;
    }
  }

  @container (height < 170px) {
    .hover-veil-overview {
      line-clamp: 2;
      -webkit-line-clamp: 2;
    }
  }

  @container (height < 130px) {
    .hover-veil-title,
    .hover-veil-original {
      display: none;
    }
  }

  @container (height < 104px) {
    .hover-veil-overview {
      display: none;
    }
  }

  @container (height < 84px) {
    .hover-veil-rating {
      display: none;
    }
  }

  @container (height < 52px) {
    .hover-veil-genres {
      display: none;
    }
  }

  @container (height < 32px) {
    .hover-veil-content {
      display: none;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .hover-veil-scrim,
    .hover-veil-group {
      transform: none !important;
      transition-duration: 1ms !important;
      transition-delay: 0ms !important;
    }
  }
</style>
