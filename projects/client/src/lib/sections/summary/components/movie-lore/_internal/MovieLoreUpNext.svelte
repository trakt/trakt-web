<script lang="ts">
  import ActionButton from "$lib/components/buttons/ActionButton.svelte";
  import ArrowRightIcon from "$lib/components/icons/ArrowRightIcon.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import type { MovieEntry } from "$lib/requests/models/MovieEntry.ts";
  import type { ShowEntry } from "$lib/requests/models/ShowEntry.ts";
  import TrackAction from "$lib/sections/media-actions/mark-as-watched/TrackAction.svelte";
  import BookmarkAction from "$lib/sections/summary/components/_internal/BookmarkAction.svelte";
  import SummaryActionsBar from "$lib/sections/summary/components/_internal/SummaryActionsBar.svelte";
  import { fromRune } from "$lib/utils/store/fromRune.svelte.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import type { Observable } from "rxjs";
  import { untrack } from "svelte";
  import { useLoreMovieEntry } from "../useLoreMovieEntry.ts";
  import { useLoreShowEntry } from "../useLoreShowEntry.ts";
  import MovieLoreEpisodeCount from "./MovieLoreEpisodeCount.svelte";
  import type { WatchFirstTitle } from "./WatchFirstTitle.ts";

  const { title }: { title: WatchFirstTitle } = $props();

  const slug = fromRune(() => title.item.slug);
  const entry: Observable<MovieEntry | ShowEntry | null | undefined> = untrack(
    () =>
      title.type === "movie" ? useLoreMovieEntry(slug) : useLoreShowEntry(slug),
  );

  const backdrop = $derived($entry?.cover.url.medium ?? title.item.poster);
  const fallback = $derived($entry?.poster.url.medium ?? title.item.poster);
</script>

<div class="trakt-movie-lore-up-next">
  <div class="up-next-image" aria-hidden="true">
    {#if $entry === undefined}
      <Skeleton height="100%" radius="0" />
    {:else if backdrop}
      <CrossOriginImage src={backdrop} {fallback} alt="" />
    {/if}
  </div>

  <div class="up-next-copy" data-theme="dark">
    <span class="up-next-label small bold">
      {m.text_movie_lore_watch_first_up_next()}
    </span>

    <div class="up-next-heading">
      <p class="up-next-title bold">
        <Link
          href={UrlBuilder.media(title.type, title.item.slug)}
          color="inherit"
          underline="hover"
        >
          {title.item.title}
        </Link>
      </p>
      {#if title.type === "show"}
        <MovieLoreEpisodeCount show={title.item} />
      {/if}
    </div>

    <RenderFor audience="authenticated">
      <div class="up-next-actions">
        {#if $entry === undefined}
          <Skeleton
            width="var(--ni-280)"
            height="var(--ni-56)"
            radius="var(--border-radius-pill)"
          />
        {:else if $entry}
          {@const media = $entry}
          <SummaryActionsBar>
            <TrackAction title={media.title} type={media.type} {media} />
            <BookmarkAction {media} />
            <ActionButton
              style="ghost"
              label={m.button_label_movie_lore_open_title({
                title: media.title,
              })}
              href={UrlBuilder.media(media.type, media.slug)}
            >
              <ArrowRightIcon />
            </ActionButton>
          </SummaryActionsBar>
        {/if}
      </div>
    </RenderFor>
  </div>
</div>

<style lang="scss">
  .trakt-movie-lore-up-next {
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    aspect-ratio: 16 / 9;
    min-height: var(--ni-192);
    overflow: hidden;
    border-radius: var(--border-radius-m);
    background-color: color-mix(
      in srgb,
      var(--color-text-primary) 8%,
      transparent
    );
    color: var(--shade-10);
    animation: up-next-in calc(var(--transition-increment) * 2) ease-out;

    .up-next-image {
      position: absolute;
      inset: 0;

      :global(img) {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: 50% 30%;
      }

      &::after {
        content: "";
        position: absolute;
        inset: 0;
        background: linear-gradient(
          180deg,
          color-mix(in srgb, var(--shade-940) 10%, transparent) 0%,
          color-mix(in srgb, var(--shade-940) 60%, transparent) 45%,
          color-mix(in srgb, var(--shade-940) 94%, transparent) 100%
        );
      }
    }

    .up-next-copy {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: var(--gap-xs);
      padding: var(--gap-m);
    }

    .up-next-label {
      color: var(--shade-10);
      opacity: 0.8;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }

    .up-next-heading {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: var(--gap-xs);
      min-width: 0;
    }

    .up-next-title {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      line-clamp: 2;
      overflow: hidden;
      font-size: var(--ni-24);
      line-height: 1.15;
      overflow-wrap: anywhere;
    }

    .up-next-actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--gap-xs);
      min-height: var(--ni-56);
    }
  }

  @keyframes up-next-in {
    from {
      opacity: 0;
    }
  }
</style>
