<script lang="ts">
  import Card from "$lib/components/card/Card.svelte";
  import { genreIcons } from "$lib/components/icons/genres/genreIcons.ts";
  import Link from "$lib/components/link/Link.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import GlobalParameterEscaper from "$lib/features/parameters/GlobalParameterEscaper.svelte";
  import { toTranslatedGenre } from "$lib/utils/formatting/string/toTranslatedGenre.ts";
  import type { Genre } from "@trakt/api";
  import { genreBrowseUrl } from "../genreBrowseUrl.ts";
  import { genreHues } from "./genreHues.ts";

  const { genre }: { genre: Genre } = $props();

  const { track } = useTrack(AnalyticsEvent.Drilldown);
</script>

<Card
  variant="transparent"
  --width-card="var(--width-landscape-card)"
  --height-card="var(--height-landscape-card-cover)"
>
  <!-- Links drop filter params they did not get from the page; this one carries its genre. -->
  <GlobalParameterEscaper enabled>
    <Link
      href={genreBrowseUrl(genre)}
      color="inherit"
      underline="none"
      onclick={() => track({ source: "browse-by-genre", type: genre })}
    >
      <div
        class="trakt-genre-tile"
        data-genre={genre}
        style:--genre-hue={genreHues[genre]}
      >
        <span class="genre-tile-icon" aria-hidden="true">
          <!-- eslint-disable-next-line svelte/no-at-html-tags -->
          {@html genreIcons[genre]}
        </span>
        <span class="genre-tile-name">{toTranslatedGenre(genre)}</span>
      </div>
    </Link>
  </GlobalParameterEscaper>
</Card>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-genre-tile {
    --genre-tile-glow: oklch(58% 0.17 var(--genre-hue));
    --genre-tile-top: oklch(40% 0.13 var(--genre-hue));
    --genre-tile-bottom: oklch(17% 0.06 calc(var(--genre-hue) + 35));
    --stroke-0: oklch(90% 0.09 var(--genre-hue) / 55%);

    position: relative;
    isolation: isolate;
    overflow: hidden;

    display: flex;
    align-items: flex-end;

    width: var(--width-override-card, var(--width-card));
    height: var(--height-override-card, var(--height-card));
    box-sizing: border-box;
    padding: var(--ni-12) var(--ni-14);

    border-radius: var(--border-radius-m);
    box-shadow: var(--shadow-base);

    color: var(--shade-10);
    background-image:
      radial-gradient(
        120% 120% at 100% 0%,
        var(--genre-tile-glow),
        transparent 60%
      ),
      linear-gradient(160deg, var(--genre-tile-top), var(--genre-tile-bottom));
  }

  .genre-tile-icon {
    position: absolute;
    z-index: -1;
    inset-block-start: -22%;
    inset-inline-end: -6%;

    width: 58%;
    aspect-ratio: 1;

    transform: rotate(-10deg);
    transition: transform var(--transition-increment) ease-out;
  }

  .genre-tile-icon :global(g) {
    stroke-width: 0.9;
  }

  .genre-tile-name {
    font-size: clamp(
      var(--ni-18),
      calc(var(--width-override-card, var(--width-card)) * 0.105),
      var(--ni-28)
    );
    font-weight: 800;
    line-height: 1.05;
    letter-spacing: -0.01em;
    text-wrap: balance;
  }

  @include for-mouse {
    .trakt-genre-tile:hover .genre-tile-icon {
      transform: rotate(-4deg) scale(1.08);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .genre-tile-icon {
      transition: none;
    }
  }
</style>
