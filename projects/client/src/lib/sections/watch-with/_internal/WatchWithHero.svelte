<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import { toTypeLine } from "./toTypeLine.ts";
  import WatchWithHeroActions from "./WatchWithHeroActions.svelte";
  import type { WatchWithHeroProps } from "./WatchWithHeroProps.ts";

  const { media, reason, onSelect, label, people }: WatchWithHeroProps =
    $props();
</script>

<div class="trakt-watch-with-hero">
  <Link
    href={UrlBuilder.media(media.type, media.slug)}
    underline="none"
    onclick={onSelect}
  >
    <div class="hero-content">
      <div class="hero-cover">
        <CrossOriginImage src={media.cover.url.medium} alt="" />
      </div>
      <div class="hero-poster">
        <CrossOriginImage
          src={media.poster.url.medium}
          alt=""
          loading="eager"
        />
      </div>
      <div class="hero-text">
        <p class="small secondary">{label}</p>
        <h2 class="hero-title">{media.title}</h2>
        <p class="small hero-reason">{reason}</p>
        <p class="small secondary">{toTypeLine(media)}</p>
      </div>
    </div>
  </Link>

  <div class="hero-actions">
    <WatchWithHeroActions {media} {people} />
  </div>
</div>

<style>
  .trakt-watch-with-hero {
    position: relative;

    .hero-content {
      display: grid;
      grid-template-columns: var(--watch-with-poster-width) minmax(0, 1fr);
      align-items: start;
      gap: var(--gap-m);
    }

    .hero-actions {
      position: absolute;
      inset-block-end: 0;
      inset-inline: calc(var(--watch-with-poster-width) + var(--gap-m)) 0;
    }

    .hero-cover {
      display: none;
    }

    .hero-poster {
      aspect-ratio: 2 / 3;
      overflow: hidden;

      border-radius: var(--border-radius-m);
      background-color: var(--color-card-background);
      box-shadow: var(--shadow-base);

      :global(img) {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }

    .hero-text {
      display: flex;
      flex-direction: column;
      gap: var(--gap-xs);
      min-width: 0;
      padding-block-end: var(--ni-52);
      overflow-wrap: anywhere;
    }

    .hero-title {
      font-size: var(--ni-22);
      line-height: 1.2;
    }

    .secondary {
      color: var(--color-text-secondary);
    }

    .hero-reason {
      color: var(--color-text-emphasis);
    }

    @container watch-with (min-width: 36rem) {
      .hero-content {
        position: relative;
        isolation: isolate;
        overflow: hidden;

        grid-template-columns: auto minmax(0, 1fr);
        align-items: end;
        gap: var(--gap-m);

        height: var(--watch-with-hero-height);
        box-sizing: border-box;
        padding: var(--ni-24);

        border-radius: var(--border-radius-xl);
        background-color: var(--shade-900);
        box-shadow: var(--shadow-base);
      }

      .hero-cover {
        display: block;
        position: absolute;
        inset: 0;
        z-index: -1;

        :global(img) {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center 25%;
        }

        &::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(
            to top,
            color-mix(in srgb, var(--shade-940) 92%, transparent),
            color-mix(in srgb, var(--shade-940) 65%, transparent) 45%,
            transparent 90%
          );
        }
      }

      .hero-poster {
        height: min(
          calc(var(--watch-with-poster-width) * 1.5),
          calc(var(--watch-with-hero-height) - 2 * var(--ni-24))
        );
      }

      .hero-actions {
        --color-foreground: var(--shade-10);
        --color-outline-text: var(--shade-10);

        inset-inline: auto var(--ni-24);
        inset-block-end: var(--ni-24);
        color: var(--shade-10);
      }

      .hero-reason {
        font-size: var(--font-size-text);
      }

      .hero-title {
        font-size: var(--ni-32);
        line-height: 1.1;
      }

      .hero-text,
      .hero-title,
      .hero-text .secondary {
        color: var(--shade-10);
      }

      .hero-text .hero-reason {
        color: var(--purple-200);
      }
    }

    @container watch-with (min-width: 44rem) {
      .hero-text {
        padding-block-end: 0;
        padding-inline-end: 14rem;
      }
    }
  }

  .hero-content:is(:global(a:focus-visible > *)) {
    border-radius: var(--border-radius-m);
    outline: var(--border-thickness-xs) solid var(--purple-300);
    outline-offset: var(--ni-4);
  }
</style>
