<script lang="ts">
  import TrackIcon from "$lib/components/icons/TrackIcon.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import MovieLoreEpisodeCount from "./MovieLoreEpisodeCount.svelte";
  import MovieLoreFilmMenu from "./MovieLoreFilmMenu.svelte";
  import MovieLoreShowMenu from "./MovieLoreShowMenu.svelte";
  import type { WatchFirstTitle } from "./WatchFirstTitle.ts";

  const {
    title,
    isLoading,
  }: {
    title: WatchFirstTitle;
    isLoading: boolean;
  } = $props();

  const { item } = $derived(title);
</script>

<div class="trakt-movie-lore-watch-first-row">
  <span class="row-poster" aria-hidden="true">
    {#if item.poster}
      <CrossOriginImage src={item.poster} alt="" />
    {/if}
  </span>

  <span class="row-text">
    <span class="row-title bold ellipsis">
      <Link
        href={UrlBuilder.media(title.type, item.slug)}
        color="inherit"
        underline="hover"
      >
        {item.title}
      </Link>
    </span>
    <span class="row-meta">
      {#if item.year}
        <span class="small secondary">{item.year}</span>
      {/if}
      {#if title.type === "show"}
        <MovieLoreEpisodeCount show={item} />
      {/if}
    </span>
  </span>

  <RenderFor audience="authenticated">
    {#if isLoading}
      <span class="row-tick" aria-hidden="true">
        <Skeleton
          width="var(--ni-24)"
          height="var(--ni-24)"
          radius="var(--border-radius-pill)"
        />
      </span>
    {:else}
      <span
        class="row-tick"
        data-state={title.isSeen ? "seen" : "unseen"}
        role={title.isSeen ? "img" : undefined}
        aria-label={title.isSeen ? m.tag_text_watched() : undefined}
        aria-hidden={title.isSeen ? undefined : "true"}
      >
        <TrackIcon state={title.isSeen ? "watched" : "unwatched"} />
      </span>
    {/if}

    {#if title.type === "movie"}
      <MovieLoreFilmMenu film={item} />
    {:else}
      <MovieLoreShowMenu show={item} />
    {/if}
  </RenderFor>
</div>

<style lang="scss">
  .trakt-movie-lore-watch-first-row {
    display: flex;
    align-items: center;
    gap: var(--gap-s);
    min-height: var(--ni-60);

    .row-poster {
      flex-shrink: 0;
      width: var(--ni-40);
      aspect-ratio: 2 / 3;
      border-radius: var(--border-radius-s);
      background-color: var(--purple-800);
      overflow: hidden;

      :global(img) {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }

    .row-text {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: var(--gap-micro);
      min-width: 0;
    }

    .row-title {
      color: var(--color-text-primary);
    }

    .row-meta {
      display: flex;
      align-items: center;
      gap: var(--gap-xs);
      min-height: var(--ni-16);
    }

    .row-tick {
      display: flex;
      flex-shrink: 0;
      align-items: center;
      justify-content: center;
      width: var(--ni-24);
      height: var(--ni-24);
      color: color-mix(in srgb, var(--color-text-primary) 35%, transparent);
      transition: color calc(var(--transition-increment) * 2) ease-out;

      :global(svg) {
        width: var(--ni-20);
        height: var(--ni-20);
      }

      &[data-state="seen"] {
        color: var(--color-accent-purple);
      }
    }
  }
</style>
