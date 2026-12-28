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
    rank,
  }: WatchWithTitleProps & { rank: number } = $props();
</script>

<Link
  href={UrlBuilder.media(media.type, media.slug)}
  underline="none"
  onclick={onSelect}
>
  <div class="trakt-watch-with-row">
    <span class="bold secondary row-rank">{rank}</span>
    <div class="row-poster">
      <CrossOriginImage src={media.poster.url.thumb} alt="" />
    </div>
    <div class="row-text">
      <p class="bold row-title">{media.title}</p>
      <p class="small secondary">{toTypeLine(media)}</p>
      <p class="small row-reason">{reason}</p>
    </div>
  </div>
</Link>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  @mixin clamp-lines($count) {
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: $count;
    line-clamp: $count;
    overflow: hidden;
  }

  .trakt-watch-with-row {
    display: grid;
    grid-template-columns: var(--ni-20) var(--ni-52) minmax(0, 1fr);
    align-items: center;
    gap: var(--gap-s);

    padding-block: var(--ni-10);

    .row-rank {
      text-align: center;
    }

    .row-poster {
      aspect-ratio: 2 / 3;
      overflow: hidden;

      border-radius: var(--border-radius-s);
      background-color: var(--color-card-background);

      :global(img) {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }

    .row-text {
      display: flex;
      flex-direction: column;
      gap: var(--gap-micro);
      min-width: 0;
      overflow-wrap: anywhere;
    }

    .row-title {
      line-height: 1.25;
    }

    .secondary {
      color: var(--color-text-secondary);
    }

    .row-reason {
      color: var(--color-text-emphasis);
    }

    @container watch-with (min-width: 36rem) {
      grid-template-columns: var(--ni-24) var(--ni-72) minmax(0, 1fr);
      gap: var(--gap-m);

      .row-title {
        font-size: var(--ni-18);
      }
    }

    @container watch-with (min-width: 44rem) {
      grid-template-areas:
        "poster poster"
        "rank text";
      grid-template-columns: auto minmax(0, 1fr);
      align-items: start;
      gap: var(--gap-xs);

      padding-block: 0;

      .row-rank {
        grid-area: rank;
      }

      .row-poster {
        grid-area: poster;
        border-radius: var(--border-radius-m);
      }

      .row-text {
        grid-area: text;
        min-height: calc(6 * var(--ni-16));
      }

      .row-title {
        @include clamp-lines(2);
        font-size: var(--font-size-text);
      }

      .row-reason {
        @include clamp-lines(3);
      }
    }

    @include for-mouse {
      .row-title {
        transition: color var(--transition-increment) ease-in-out;
      }

      &:hover .row-title {
        color: var(--color-link-active);
      }
    }
  }

  :global(a:focus-visible) > .trakt-watch-with-row {
    border-radius: var(--border-radius-s);
    outline: var(--border-thickness-xs) solid var(--purple-300);
  }
</style>
