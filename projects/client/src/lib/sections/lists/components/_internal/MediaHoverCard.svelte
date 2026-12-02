<script lang="ts">
  import FlipCard from "$lib/components/card/FlipCard.svelte";
  import { TagIntlProvider } from "$lib/components/media/tags/TagIntlProvider";
  import GenreList from "$lib/components/summary/GenreList.svelte";
  import type { MediaInputDefault } from "$lib/models/MediaInput";
  import type { Snippet } from "svelte";
  import SummaryCardBackgroundImage from "./SummaryCardBackgroundImage.svelte";
  import SummaryCardRating from "../SummaryCardRating.svelte";

  const {
    children,
    media,
    title,
    tag,
    subtitle,
    bottomTag,
    runtime,
    ratingTag,
    hasRating = true,
    note,
  }: {
    children: Snippet<[Snippet<[Snippet]>]>;
    media: MediaInputDefault;
    title?: string;
    tag?: Snippet;
    subtitle?: string;
    bottomTag?: Snippet;
    runtime?: number;
    ratingTag?: Snippet;
    hasRating?: boolean;
    note?: Snippet;
  } = $props();

  let isFlipped = $state(false);
  let hasFlipped = $state(false);
  let coverArea = $state<HTMLElement>();

  const hasTitles = $derived(!!title || !!subtitle);
  const isMetaInRatingRow = $derived(!hasTitles && !ratingTag);

  const hasDistinctOriginalTitle = $derived(
    title && media.originalTitle
      ? title.toLowerCase() !== media.originalTitle.toLowerCase()
      : false,
  );

  function hoverFlip(node: HTMLElement) {
    const isPopupOpen = () =>
      node.querySelector('[data-popup-state="opened"]') != null;

    let isOverCover = false;

    const setFlipped = (next: boolean) => {
      if (isPopupOpen()) {
        return;
      }

      hasFlipped ||= next;
      isFlipped = next;
    };

    const onMove = (event: PointerEvent) => {
      const rect = coverArea?.getBoundingClientRect();

      isOverCover = rect != null &&
        event.clientX >= rect.left && event.clientX <= rect.right &&
        event.clientY >= rect.top && event.clientY <= rect.bottom;

      setFlipped(isOverCover);
    };

    const onLeave = () => {
      isOverCover = false;
      setFlipped(false);
    };

    const popupObserver = new MutationObserver(() => setFlipped(isOverCover));

    node.addEventListener("pointermove", onMove);
    node.addEventListener("pointerleave", onLeave);
    popupObserver.observe(node, {
      subtree: true,
      attributeFilter: ["data-popup-state"],
    });

    return {
      destroy() {
        node.removeEventListener("pointermove", onMove);
        node.removeEventListener("pointerleave", onLeave);
        popupObserver.disconnect();
      },
    };
  }
</script>

{#snippet flip(cover: Snippet)}
  <div class="hover-card-cover" bind:this={coverArea}>
    <FlipCard
      {isFlipped}
      front={cover}
      {back}
      --border-radius-flip-card="var(--border-radius-m)"
    />
  </div>
{/snippet}

{#snippet back()}
  <div class="hover-card-back" class:has-note={!!note}>
    {#if hasFlipped}
      <SummaryCardBackgroundImage
        src={media.cover.url.thumb}
        alt={media.title}
      />

      {#if note}
        <div class="hover-card-note">
          {@render note()}
        </div>
      {/if}

      {#snippet genre(classList: string)}
        <GenreList {classList} separator=", " genres={media.genres} />
      {/snippet}

      {#snippet meta()}
        <div class="hover-card-meta">
          {@render genre("small secondary")}
          {#if runtime}
            <p class="small secondary no-wrap" aria-hidden="true">•</p>
            <p class="small secondary no-wrap">
              {TagIntlProvider.toDuration(runtime)}
            </p>
          {/if}
        </div>
      {/snippet}

      {#if !isMetaInRatingRow || tag}
        <div class="hover-card-details">
          {#if hasTitles}
            <div class="hover-card-titles">
              {#if title}
                <p class="trakt-card-title">{title}</p>
              {/if}

              {#if subtitle}
                <p class="trakt-card-subtitle small secondary">
                  <bdi dir="ltr">{subtitle}</bdi>
                </p>
              {:else}
                {#if hasDistinctOriginalTitle}
                  <p class="trakt-card-subtitle secondary">
                    ({media.originalTitle})
                  </p>
                {/if}

                {@render genre("trakt-card-subtitle small secondary")}
              {/if}
            </div>
          {:else if !isMetaInRatingRow}
            {@render meta()}
          {/if}

          {#if tag}
            <div class="hover-card-tags">
              {@render tag()}
            </div>
          {/if}
        </div>
      {/if}

      <div class="hover-card-bottom">
        {#if isMetaInRatingRow}
          {@render meta()}
        {/if}
        {@render ratingTag?.()}
        {#if hasRating}
          <SummaryCardRating item={media} />
        {/if}
      </div>

      {#if bottomTag}
        <div class="hover-card-bottom-tag">
          {@render bottomTag()}
        </div>
      {/if}
    {/if}
  </div>
{/snippet}

<div
  class="trakt-media-hover-card"
  class:is-flipped={isFlipped}
  use:hoverFlip
>
  {@render children(flip)}
</div>

<style>
  .trakt-media-hover-card {
    --transform-card-action-bar: perspective(var(--flip-card-perspective))
        translateZ(calc(sin(var(--flip-card-angle)) * var(--flip-card-lift)))
        rotateY(
          calc(var(--flip-card-angle) - round(var(--flip-card-angle), 180deg))
        );

    transition: var(--transition-flip-card);

    &.is-flipped {
      --flip-card-angle: 180deg;
    }
  }

  .hover-card-back {
    position: absolute;
    inset: 0;

    box-sizing: border-box;

    display: flex;
    flex-direction: column;
    justify-content: flex-end;

    color: var(--color-text-primary);
    background: var(--color-card-background);
    border-radius: var(--border-radius-m);
    outline: var(--border-thickness-xs) solid var(--color-card-border-hover);
    overflow: hidden;

    &.has-note > :not(.hover-card-note) {
      flex-shrink: 0;
    }
  }

  .hover-card-note {
    position: relative;
    z-index: var(--layer-raised);

    display: flex;
    flex-direction: column;

    min-height: 0;
    margin-bottom: auto;
    /* Lines up with the title and starts under the ⋯ and note icons. */
    padding-top: var(--ni-36);
    padding-inline: var(--ni-12);
    padding-bottom: var(--ni-12);
    box-sizing: border-box;

    background: var(--color-hover-card-note-background);
  }

  .hover-card-details {
    position: relative;
    z-index: var(--layer-raised);

    display: flex;
    flex-direction: column;
    gap: var(--gap-s);

    min-height: 0;
    overflow: hidden;

    padding: var(--ni-12);
    padding-bottom: var(--gap-s);
  }

  .hover-card-titles {
    display: flex;
    flex-direction: column;
    gap: var(--gap-micro);

    .trakt-card-title,
    .trakt-card-subtitle,
    :global(.trakt-card-subtitle) {
      display: -webkit-box;

      line-clamp: 2;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;

      white-space: initial;
      overflow: hidden;
    }

    .trakt-card-title {
      min-width: 0;
      font-size: var(--font-size-text);
    }

    .trakt-card-subtitle,
    :global(.trakt-card-subtitle) {
      color: var(--color-text-secondary);
    }
  }

  .hover-card-tags {
    :global(.trakt-tag-bar) {
      display: grid;
      grid-template-columns: 1fr 1fr;

      :global(:not(:last-child))::after {
        display: none;
      }
    }
  }

  .hover-card-meta {
    display: flex;
    align-items: center;
    gap: var(--gap-micro);

    min-width: 0;
    color: var(--color-text-secondary);
  }

  .hover-card-bottom {
    position: relative;
    z-index: var(--layer-raised);

    display: flex;
    align-items: center;
    gap: var(--gap-xs);

    padding: var(--ni-12);
    padding-top: 0;

    :global(.trakt-summary-card-rating) {
      margin-inline-start: auto;
    }

    &:has(+ .hover-card-bottom-tag) {
      padding-bottom: var(--gap-s);
    }
  }

  .hover-card-bottom-tag {
    position: relative;
    z-index: var(--layer-raised);

    padding: var(--ni-12);
    padding-top: 0;
  }
</style>
