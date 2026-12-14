<script lang="ts">
  import ShareButton from "$lib/components/buttons/share/ShareButton.svelte";
  import type { MovieProgressEntry } from "$lib/requests/models/MovieProgressEntry";
  import DropAction from "$lib/sections/media-actions/drop/DropAction.svelte";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import MediaItem from "../../components/MediaItem.svelte";
  import MarkAsCompletedAction from "./MarkAsCompletedAction.svelte";
  import UpNextMovieSwipe from "./UpNextMovieSwipe.svelte";

  const {
    movie,
    playbackId,
    style,
  }: {
    movie: MovieProgressEntry;
    playbackId: number;
    style: "cover" | "summary";
  } = $props();
</script>

{#snippet action()}
  <MarkAsCompletedAction
    style="action"
    size="small"
    media={movie}
    {playbackId}
  />
{/snippet}

{#snippet popupActions()}
  <MarkAsCompletedAction style="dropdown-item" media={movie} {playbackId} />

  <ShareButton
    style="dropdown-item"
    title={movie.title}
    urlOverride={UrlBuilder.media(movie.type, movie.slug)}
    source={{ id: "continue-watching-menu", type: movie.type }}
  />

  <DropAction
    style="dropdown-item"
    title={movie.title}
    id={movie.id}
    type="movie"
    {playbackId}
  />
{/snippet}

<UpNextMovieSwipe {movie} {style} {playbackId}>
  <MediaItem
    type="movie"
    media={movie}
    variant="next"
    {style}
    {action}
    {popupActions}
    progress={movie.progress ?? 0}
    minutesLeft={movie.minutesLeft}
  />
</UpNextMovieSwipe>
