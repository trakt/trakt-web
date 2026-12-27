<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import { toTypeLine } from "./toTypeLine.ts";
  import type { WatchWithTitleProps } from "./WatchWithTitleProps.ts";

  const {
    media,
    reason,
    onSelect,
    label,
  }: WatchWithTitleProps & { label: string } = $props();
</script>

<Link
  href={UrlBuilder.media(media.type, media.slug)}
  underline="none"
  onclick={onSelect}
>
  <div class="trakt-watch-with-hero">
    <div class="hero-cover">
      <CrossOriginImage src={media.cover.url.medium} alt="" />
    </div>
    <div class="hero-poster">
      <CrossOriginImage src={media.poster.url.medium} alt="" loading="eager" />
    </div>
    <div class="hero-text">
      <p class="small secondary">{label}</p>
      <h2 class="hero-title">{media.title}</h2>
      <p class="small hero-reason">{reason}</p>
      <p class="small secondary">{toTypeLine(media)}</p>
    </div>
  </div>
</Link>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-watch-with-hero {
    display: grid;
    grid-template-columns: var(--ni-132) minmax(0, 1fr);
    align-items: start;
    gap: var(--gap-m);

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

    @include for-desktop {
      position: relative;
      isolation: isolate;
      overflow: hidden;

      grid-template-columns: var(--ni-180) minmax(0, 1fr);
      align-items: end;
      gap: var(--gap-l);

      height: 100%;
      box-sizing: border-box;
      padding: var(--ni-32);

      border-radius: var(--border-radius-xl);
      background-color: var(--shade-900);
      box-shadow: var(--shadow-base);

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
        }

        &::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(
            to top,
            color-mix(in srgb, var(--shade-940) 92%, transparent),
            color-mix(in srgb, var(--shade-940) 60%, transparent) 35%,
            transparent 75%
          );
        }
      }

      .hero-text {
        gap: var(--gap-s);
      }

      .hero-title {
        font-size: var(--ni-40);
        line-height: 1.1;
      }

      .hero-text,
      .hero-title,
      .hero-text .secondary,
      .hero-text .hero-reason {
        color: var(--shade-10);
      }
    }
  }

  :global(a:focus-visible) > .trakt-watch-with-hero {
    border-radius: var(--border-radius-m);
    outline: var(--border-thickness-xs) solid var(--purple-300);
    outline-offset: var(--ni-4);
  }
</style>
