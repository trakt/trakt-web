<script lang="ts">
  import { page } from "$app/state";
  import { useUser } from "$lib/features/auth/stores/useUser";
  import * as m from "$lib/features/i18n/messages";
  import { SHARE_TYPE_DIMENSIONS } from "$lib/features/share/models/ShareType";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import type { ActionReturn } from "svelte/action";
  import YirScene from "../scenes/YirScene.svelte";
  import type { YirShareFormat } from "./YirShareFormat";
  import YirShareFileActions from "./YirShareFileActions.svelte";
  import YirShareLinkActions from "./YirShareLinkActions.svelte";
  import YirShareTile from "./YirShareTile.svelte";

  const { id, index, year }: { id: string; index: number; year: number } =
    $props();

  const { user } = useUser();
  const slug = $derived($user?.slug);

  const formats: ReadonlyArray<YirShareFormat> = [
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

  const trackActiveSlide = (list: HTMLElement): ActionReturn => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (!visible) return;
        activeIndex = slides.findIndex((slide) => slide === visible.target);
      },
      { root: list, threshold: 0.6 },
    );

    slides.forEach((slide) => observer.observe(slide));
    return { destroy: () => observer.disconnect() };
  };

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
        aria-label={m.yir_2026_share_carousel_label()}
        use:trackActiveSlide
      >
        {#each formats as format, position (format.key)}
          <li
            class="yir-share-card"
            data-format={format.key}
            bind:this={slides[position]}
          >
            <YirShareTile
              label={format.label}
              alt={m.yir_2026_share_card_alt({
                format: format.label,
                year: String(year),
              })}
              src={UrlBuilder.api.yirShareableImage({
                slug,
                year,
                shape: format.shape,
              })}
              fileName={`trakt-${year}-${format.key}.jpg`}
              ratio={toRatio(format)}
            >
              {#snippet actions(file)}
                {#if format.key === "link"}
                  <YirShareLinkActions url={pageUrl} {title} />
                {:else}
                  <YirShareFileActions {file} {title} format={format.key} />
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
            class:is-active={position === activeIndex}
            type="button"
            aria-label={m.yir_2026_share_go_to({ format: format.label })}
            aria-current={position === activeIndex}
            onclick={() => goTo(position)}
          ></button>
        {/each}
      </div>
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

  .yir-share-dots {
    display: none;
  }

  @include for-tablet-sm-and-below {
    .yir-share-cards {
      --yir-share-height: min(56svh, var(--ni-480));

      display: flex;
      align-items: flex-end;
      gap: var(--ni-16);
      margin-inline: calc(-1 * var(--ni-24));
      padding: var(--ni-16) var(--ni-24) var(--ni-40);
      margin-block: calc(-1 * var(--ni-16)) calc(-1 * var(--ni-40));
      overflow-x: auto;
      overscroll-behavior-x: contain;
      scroll-snap-type: x mandatory;
      scroll-padding-inline: var(--ni-24);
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
      width: calc(var(--yir-share-height) * 0.5625);
    }

    .yir-share-card[data-format="feed"] {
      width: min(80vw, calc(var(--yir-share-height) * 0.75));
    }

    .yir-share-card[data-format="link"] {
      width: 84vw;
    }

    .yir-share-dots {
      display: flex;
      justify-content: center;
      gap: var(--ni-4);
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
</style>
