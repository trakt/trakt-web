<script lang="ts">
  import { page } from "$app/state";
  import * as m from "$lib/features/i18n/messages";
  import { SHARE_TYPE_DIMENSIONS } from "$lib/features/share/models/ShareType";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import { onDestroy } from "svelte";
  import type { ActionReturn } from "svelte/action";
  import YirScene from "../scenes/YirScene.svelte";
  import type { YirShareFormat } from "./YirShareFormat";
  import type { YirShareOwner } from "./YirShareOwner";
  import YirShareFileActions from "./YirShareFileActions.svelte";
  import YirShareLinkActions from "./YirShareLinkActions.svelte";
  import YirShareActiveActions from "./YirShareActiveActions.svelte";
  import YirShareTile from "./YirShareTile.svelte";
  import { warmShareImageFiles } from "./warmShareImageFiles";

  const {
    id,
    index,
    owner,
    year,
  }: { id: string; index: number; owner: YirShareOwner; year: number } =
    $props();

  const slug = $derived(owner.slug);
  const slurm = $derived(owner.isPrivate ? owner.slurm : undefined);

  const allFormats: ReadonlyArray<YirShareFormat> = [
    {
      key: "story",
      shape: "story",
      shareType: "story",
      label: m.yir_2026_share_format_story(),
    },
    {
      key: "feed",
      shape: "cover",
      shareType: "feed",
      label: m.yir_2026_share_format_feed(),
    },
    {
      key: "link",
      shape: "og",
      shareType: "open-graph",
      label: m.yir_2026_share_format_link(),
    },
  ];

  const formats = $derived(
    owner.isPrivate
      ? allFormats.filter((format) => format.key !== "link")
      : allFormats,
  );

  const sources = $derived(
    slug
      ? formats.map((format) => ({
          format,
          url: UrlBuilder.api.yirShareableImage({
            slug,
            year,
            shape: format.shape,
            slurm,
          }),
          fileName: `trakt-${year}-${format.key}.jpg`,
        }))
      : [],
  );

  const isSaveData = () =>
    (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection?.saveData === true;

  const lowPriorityFetch: typeof globalThis.fetch = (input, init) =>
    fetch(input, { ...init, priority: "low" });

  $effect(() => {
    if (isSaveData()) return;
    return warmShareImageFiles({ sources, fetch: lowPriorityFetch });
  });

  const toRatio = (format: YirShareFormat) => {
    const { width, height } = SHARE_TYPE_DIMENSIONS[format.shareType];
    return width / height;
  };

  const title = $derived(m.yir_2026_share_text({ year: String(year) }));
  const pageUrl = $derived(
    slug ? `${page.url.origin}${UrlBuilder.users(slug).yearToDate(year)}` : "",
  );

  const isReducedMotion = useMedia(WellKnownMediaQuery.reducedMotion);

  let activeIndex = $state(0);
  let slides: HTMLElement[] = $state([]);
  let slideObserver: IntersectionObserver | undefined;

  const observeSlides = () =>
    (slideObserver ??= new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (!visible) return;
        activeIndex = Number(visible.target.getAttribute("data-position"));
      },
      { threshold: 0.6 },
    ));

  const trackSlide = (slide: HTMLElement): ActionReturn => {
    const observer = observeSlides();
    observer.observe(slide);
    return { destroy: () => observer.unobserve(slide) };
  };

  onDestroy(() => slideObserver?.disconnect());

  let files = $state<Partial<Record<YirShareFormat["key"], File>>>({});

  const activeSource = $derived(sources.at(activeIndex));
  const linkSource = $derived(
    sources.find((source) => source.format.key === "link"),
  );

  const goTo = (position: number) =>
    slides.at(position)?.scrollIntoView({
      behavior: $isReducedMotion ? "auto" : "smooth",
      block: "nearest",
      inline: "center",
    });
</script>

{#if slug}
  <YirScene
    {id}
    {index}
    kicker={m.yir_2026_share_kicker()}
    title={m.yir_2026_share_title()}
    lead={m.yir_2026_share_lead({ year: String(year) })}
  >
    <div class="yir-share" data-reveal style:--d="calc(var(--yir-beat) * 2)">
      <ul
        class="yir-share-cards"
        class:has-link={!owner.isPrivate}
        aria-label={m.yir_2026_share_carousel_label()}
      >
        {#each sources as { format, url, fileName }, position (format.key)}
          <li
            class="yir-share-card"
            data-format={format.key}
            data-position={position}
            bind:this={slides[position]}
            use:trackSlide
          >
            <YirShareTile
              label={format.label}
              alt={m.yir_2026_share_card_alt({
                format: format.label,
                year: String(year),
              })}
              src={url}
              {fileName}
              ratio={toRatio(format)}
              onready={(file) => (files = { ...files, [format.key]: file })}
            >
              {#snippet actions(file)}
                {#if format.key === "link"}
                  <YirShareLinkActions url={pageUrl} {title} />
                {:else}
                  <YirShareFileActions
                    {file}
                    {title}
                    format={format.key}
                    src={url}
                  />
                {/if}
              {/snippet}
            </YirShareTile>
          </li>
        {/each}
      </ul>

      <div class="yir-share-dots">
        {#each formats as format, position (format.key)}
          <button
            class="yir-share-dot"
            data-format={format.key}
            class:is-active={position === activeIndex}
            type="button"
            aria-label={m.yir_2026_share_go_to({ format: format.label })}
            aria-current={position === activeIndex}
            onclick={() => goTo(position)}
          ></button>
        {/each}
      </div>

      {#if activeSource}
        <div class="yir-share-active-actions">
          {#key activeSource.format.key === "link"}
            <YirShareActiveActions
              format={activeSource.format.key}
              src={activeSource.url}
              file={files[activeSource.format.key]}
              {title}
              {pageUrl}
            />
          {/key}
        </div>
      {/if}

      {#if linkSource}
        <section class="yir-share-link-block">
          <h3 class="yir-share-link-title">{m.yir_2026_share_link_row()}</h3>
          {#key linkSource.url}
            <YirShareTile
              label={linkSource.format.label}
              alt={m.yir_2026_share_card_alt({
                format: linkSource.format.label,
                year: String(year),
              })}
              src={linkSource.url}
              fileName={linkSource.fileName}
              ratio={toRatio(linkSource.format)}
            >
              {#snippet actions()}{/snippet}
            </YirShareTile>
          {/key}
          <div class="yir-share-link-actions">
            <YirShareLinkActions url={pageUrl} {title} isQuiet />
          </div>
        </section>
      {/if}
    </div>
  </YirScene>
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .yir-share {
    --yir-share-footer-height: var(--ni-56);

    position: relative;
  }

  .yir-share-cards {
    --yir-share-width: clamp(var(--ni-240), 34cqi, var(--ni-440));
    --yir-share-gap: var(--ni-32);

    position: relative;
    display: grid;
    grid-template-columns:
      calc(
        0.5625 *
          (
            1.525 * var(--yir-share-width) + var(--yir-share-gap) +
              var(--yir-share-footer-height)
          )
      )
      var(--yir-share-width);
    grid-template-areas:
      "story feed"
      "story link";
    justify-content: center;
    align-items: start;
    gap: var(--yir-share-gap);
    margin: 0;
    padding: 0;
    list-style: none;

    &::before {
      content: "";
      position: absolute;
      inset: -15%;
      z-index: -1;
      background: radial-gradient(
        closest-side,
        color-mix(in srgb, var(--color-yir-accent) 22%, transparent),
        transparent
      );
      pointer-events: none;
    }
  }

  .yir-share-cards:not(.has-link) {
    grid-template-columns:
      calc(0.5625 * var(--yir-share-width))
      var(--yir-share-width);
    grid-template-areas: "story feed";
  }

  .yir-share-card {
    min-width: 0;
  }

  .yir-share-card[data-format="story"] {
    grid-area: story;
  }

  .yir-share-card[data-format="feed"] {
    grid-area: feed;
  }

  .yir-share-card[data-format="link"] {
    grid-area: link;
  }

  .yir-share-dots,
  .yir-share-active-actions,
  .yir-share-link-block {
    display: none;
  }

  @include for-tablet-sm-and-below {
    .yir-share-cards {
      --yir-share-height: min(60svh, var(--ni-520));
      --yir-share-stage-height: var(--yir-share-height);
      --yir-share-footer-display: none;
      --yir-share-story-width: calc(var(--yir-share-height) * 0.5625);
      --yir-share-feed-width: min(80vw, var(--yir-share-height));
      --yir-share-link-width: 84vw;
      --yir-share-last-width: var(--yir-share-link-width);

      display: flex;
      justify-content: flex-start;
      align-items: flex-end;
      gap: var(--ni-16);
      margin-inline: calc(-1 * var(--ni-24));
      padding-block: var(--ni-48) var(--ni-80);
      padding-inline: calc(
          50% + var(--ni-24) - var(--yir-share-story-width) / 2
        )
        calc(50% + var(--ni-24) - var(--yir-share-last-width) / 2);
      margin-block: calc(-1 * var(--ni-48)) calc(-1 * var(--ni-80));
      overflow-x: auto;
      overscroll-behavior-x: contain;
      scroll-snap-type: x mandatory;
      scrollbar-width: none;

      &::-webkit-scrollbar {
        display: none;
      }

      &::before {
        display: none;
      }
    }

    .yir-share-card {
      flex: none;
      scroll-snap-align: center;
    }

    .yir-share-card[data-format="story"] {
      width: var(--yir-share-story-width);
    }

    .yir-share-cards:not(.has-link) {
      --yir-share-last-width: var(--yir-share-feed-width);
    }

    .yir-share-card[data-format="feed"] {
      width: var(--yir-share-feed-width);
    }

    .yir-share-card[data-format="link"] {
      width: var(--yir-share-link-width);
    }

    .yir-share-dots {
      position: relative;
      display: flex;
      justify-content: center;
      gap: var(--ni-4);
      margin-top: var(--ni-4);
    }

    .yir-share-active-actions {
      --yir-share-action-icon-animation: yir-share-action-icon-in;

      position: relative;
      display: flex;
      justify-content: center;
      gap: var(--ni-8);
      min-height: var(--ni-40);
      margin-top: var(--ni-16);
    }

    .yir-share-dot {
      -webkit-tap-highlight-color: transparent;
      display: grid;
      place-items: center;
      width: var(--ni-24);
      height: var(--ni-24);
      padding: 0;
      border: 0;
      background: none;
      cursor: pointer;

      &::after {
        content: "";
        width: var(--ni-8);
        height: var(--ni-8);
        border-radius: 50%;
        background: var(--color-yir-text-muted);
      }

      &.is-active::after {
        width: var(--ni-20);
        border-radius: var(--border-radius-xxl);
        background: var(--color-yir-accent);
      }

      &:focus-visible {
        outline: var(--ni-2) solid var(--color-yir-text-primary);
        outline-offset: var(--ni-2);
      }
    }
  }

  @include for-mobile {
    .yir-share-cards {
      --yir-share-height: min(60svh, 112vw);
      --yir-share-feed-width: min(88vw, var(--yir-share-height));
      --yir-share-last-width: var(--yir-share-feed-width);
      --yir-share-stage-align: end;
    }

    .yir-share-card[data-format="feed"] {
      width: var(--yir-share-feed-width);
    }

    .yir-share-card[data-format="link"],
    .yir-share-dot[data-format="link"] {
      display: none;
    }

    .yir-share-link-block {
      --yir-share-footer-display: none;

      position: relative;
      display: flex;
      flex-direction: column;
      align-items: stretch;
      gap: var(--ni-16);
      margin-top: var(--ni-56);
    }

    .yir-share-link-title {
      margin: 0 0 var(--ni-4);
      font-family: var(--yir-font-display);
      font-size: var(--ni-28);
      font-weight: 400;
      line-height: 1.1;
      text-align: center;
      color: var(--color-yir-text-primary);
    }

    .yir-share-link-actions {
      display: flex;
      justify-content: center;
      gap: var(--ni-8);
    }
  }
</style>
