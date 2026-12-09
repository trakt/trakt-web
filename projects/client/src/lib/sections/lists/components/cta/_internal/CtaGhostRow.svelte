<script lang="ts">
  import PlusIcon from "$lib/components/icons/PlusIcon.svelte";
  import SearchIcon from "$lib/components/icons/SearchIcon.svelte";
  import TrackIcon from "$lib/components/icons/TrackIcon.svelte";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import type { CtaItemIntl } from "../CtaItemIntl";
  import type { ListCta, MediaCta } from "../models/Cta";
  import CtaButton from "./CtaButton.svelte";
  import { ctaGhostRowCopy } from "./ctaGhostRowCopy";
  import { useCtaCardVariant } from "./useCtaCardVariant";
  import { usePlaceholderCover } from "./usePlaceholderCover";

  const {
    cta,
    intl,
  }: {
    cta: MediaCta | ListCta;
    intl: CtaItemIntl;
  } = $props();

  const PANE_LINES = [
    ["67%", "43%"],
    ["53%", "57%"],
    ["72%", "38%"],
    ["57%", "48%"],
    ["62%", "45%"],
  ] as const;

  const copy = $derived(ctaGhostRowCopy(cta));
  const variant = $derived(useCtaCardVariant(cta));
  const { previews } = $derived(usePlaceholderCover(cta));

  const paneArt = (index: number) => {
    const preview = $previews?.at(index + 1);

    return $variant === "portrait"
      ? preview?.poster.url.thumb
      : preview?.cover.url.thumb;
  };
</script>

{#snippet buttonIcon()}
  {#if cta.type === "personal-list" || cta.type === "smart-list" || copy.action?.kind === "connect"}
    <PlusIcon />
  {:else if copy.action?.kind === "mark-watched"}
    <TrackIcon />
  {:else}
    <SearchIcon />
  {/if}
{/snippet}

{#snippet art(src: string | undefined)}
  {#if src}
    <div class="ghost-row-art">
      <CrossOriginImage {src} alt="" />
    </div>
  {/if}
{/snippet}

<div class="trakt-cta-ghost-row" data-variant={$variant}>
  <div class="ghost-row-copy">
    {@render art($previews?.at(0)?.cover.url.medium)}
    <span class="ghost-row-scrim" aria-hidden="true"></span>

    <div class="ghost-row-text">
      <span class="ghost-row-title bold">{copy.title}</span>
      <p class="ghost-row-body">{copy.body}</p>

      <div class="ghost-row-action">
        <CtaButton
          {cta}
          {intl}
          action={copy.action}
          icon={buttonIcon}
          size="small"
        />
      </div>
    </div>
  </div>

  {#each PANE_LINES as [titleWidth, subtitleWidth], index (index)}
    <div class="ghost-row-pane" aria-hidden="true">
      <div class="ghost-row-pane-cover">
        {@render art(paneArt(index))}
      </div>
      <div class="ghost-row-pane-lines">
        <span class="ghost-row-line" style:--line-width={titleWidth}></span>
        <span class="ghost-row-line" style:--line-width={subtitleWidth}></span>
      </div>
    </div>
  {/each}
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-cta-ghost-row {
    --ghost-row-dir: to right;
    --ghost-row-pane-width: var(--width-landscape-card);
    --ghost-row-pane-height: var(--height-landscape-card-cover);
    --ghost-row-height: var(--height-landscape-card);
    --ghost-row-item-count: var(--list-landscape-item-count);
    --ghost-row-width: var(--width-cta-list-placeholder-card);
    --ghost-row-step: calc(var(--ghost-row-pane-width) + var(--list-gap));
    --ghost-row-copy-panes: max(
      2,
      round(down, var(--ghost-row-item-count) / 2, 1)
    );
    --ghost-row-copy-width: min(
      var(--ghost-row-width),
      var(--ghost-row-copy-panes) * var(--ghost-row-step) - var(--list-gap)
    );
    --ghost-row-inset: var(--ni-28);
    --ghost-row-scrim-end: 55%;

    &:dir(rtl) {
      --ghost-row-dir: to left;
    }

    &[data-variant="portrait"] {
      --ghost-row-pane-width: var(--width-portrait-card);
      --ghost-row-pane-height: var(--height-portrait-card-cover);
      --ghost-row-height: var(--height-portrait-card);
      --ghost-row-item-count: var(--list-item-count);
    }

    display: flex;
    gap: var(--list-gap);
    overflow: hidden;

    width: var(--ghost-row-width);
    height: var(--ghost-row-height);

    color: var(--color-text-primary);

    @include for-mobile {
      --ghost-row-copy-width: var(--ghost-row-width);
      --ghost-row-inset: var(--ni-20);
      --ghost-row-scrim-end: 75%;
    }
  }

  .ghost-row-copy,
  .ghost-row-pane-cover {
    position: relative;
    isolation: isolate;
    overflow: hidden;

    border-radius: var(--border-radius-m);
    background-color: var(--color-card-background);
    box-shadow: var(--shadow-base);

    &::after {
      content: "";
      position: absolute;
      inset: 0;
      padding: var(--border-thickness-xxs);
      pointer-events: none;

      border-radius: inherit;
      background: var(--background-cta-glass-edge);
      mask:
        linear-gradient(black 0 0) content-box,
        linear-gradient(black 0 0);
      mask-composite: exclude;
    }
  }

  .ghost-row-copy {
    flex: none;
    width: var(--ghost-row-copy-width);
  }

  .ghost-row-art {
    position: absolute;
    inset: 0;
    z-index: -1;

    :global(img) {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    &::after {
      content: "";
      position: absolute;
      inset: 0;

      background-color: color-mix(in srgb, var(--shade-1000) 15%, transparent);
    }
  }

  .ghost-row-scrim {
    position: absolute;
    inset: 0;
    pointer-events: none;

    background: linear-gradient(
      var(--ghost-row-dir),
      color-mix(in srgb, var(--color-card-background) 92%, transparent) 55%,
      color-mix(
        in srgb,
        var(--color-card-background) var(--ghost-row-scrim-end),
        transparent
      )
    );
  }

  .ghost-row-text {
    position: relative;
    box-sizing: border-box;
    height: 100%;

    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: flex-start;

    padding-inline: var(--ghost-row-inset);
  }

  .ghost-row-title {
    font-size: var(--font-size-ghost-row-title);
    line-height: calc(var(--font-size-ghost-row-title) + var(--ni-6));
    letter-spacing: -0.02em;

    @include for-mobile {
      letter-spacing: -0.01em;
    }
  }

  .ghost-row-body {
    margin-top: var(--ni-4);
    max-width: var(--ni-440);

    line-height: var(--ni-20);
    color: var(--color-cta-ghost-row-body);
    text-wrap: pretty;
  }

  .ghost-row-title,
  .ghost-row-body {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    overflow: hidden;
  }

  .ghost-row-action {
    margin-top: var(--ni-14);

    @include for-mobile {
      margin-top: var(--ni-12);
    }
  }

  .ghost-row-pane {
    --ghost-row-dim: 20%;

    flex: none;
    width: var(--ghost-row-pane-width);

    &:nth-child(2) {
      --ghost-row-dim: 30%;
    }
  }

  .ghost-row-pane-cover {
    height: var(--ghost-row-pane-height);

    .ghost-row-art {
      filter: grayscale(1);
    }

    &::before {
      content: "";
      position: absolute;
      inset: 0;

      background-color: color-mix(
        in srgb,
        var(--color-card-background) var(--ghost-row-dim),
        transparent
      );
    }
  }

  .ghost-row-pane-lines {
    display: flex;
    flex-direction: column;
    gap: var(--ni-6);

    padding-block-start: var(--ni-8);
  }

  .ghost-row-line {
    width: var(--line-width);
    height: var(--ni-10);

    border-radius: var(--border-radius-pill);
    background-color: color-mix(
      in srgb,
      var(--color-foreground) 6%,
      transparent
    );

    & + & {
      background-color: color-mix(
        in srgb,
        var(--color-foreground) 4%,
        transparent
      );
    }
  }
</style>
