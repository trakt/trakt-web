<script lang="ts">
  import ShareButton from "$lib/components/buttons/share/ShareButton.svelte";
  import { useSpoilerFreeEpisodeTitle } from "$lib/features/spoilers/useSpoilerFreeEpisodeTitle.ts";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import type { EpisodeProgressEntry } from "$lib/requests/models/EpisodeProgressEntry";
  import type { MovieProgressEntry } from "$lib/requests/models/MovieProgressEntry";
  import type { ShowEntry } from "$lib/requests/models/ShowEntry";
  import RestoreAction from "$lib/sections/media-actions/restore/RestoreAction.svelte";
  import { of } from "rxjs";
  import DropAction from "$lib/sections/media-actions/drop/DropAction.svelte";
  import MarkAsWatchedAction from "$lib/sections/media-actions/mark-as-watched/MarkAsWatchedAction.svelte";
  import { episodeMetaInfo } from "$lib/utils/intl/episodeMetaInfo.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import EpisodeItem from "../../components/EpisodeItem.svelte";
  import MovieProgressItem from "./MovieProgressItem.svelte";
  import UpNextSwipe from "./UpNextSwipe.svelte";

  type UpNextEpisodeProps = {
    episode: EpisodeProgressEntry;
    show: ShowEntry;
    status: "hidden" | "watching";
  };

  type UpNextMovieProps = {
    movie: MovieProgressEntry;
    playbackId: number;
  };

  type UpNextProps = (UpNextEpisodeProps | UpNextMovieProps) & {
    style: "cover" | "summary";
  };

  const { style, ...props }: UpNextProps = $props();

  const spoilerFreeTitle = $derived(
    "episode" in props
      ? useSpoilerFreeEpisodeTitle({
          episode: props.episode,
          show: props.show,
        })
      : of(""),
  );
</script>

{#if "episode" in props}
  <UpNextSwipe
    target={{ type: "episode", media: props.episode, show: props.show }}
    show={props.show}
    {style}
  >
    <EpisodeItem
      episode={props.episode}
      media={props.show}
      status={props.status}
      {style}
      source="continue-watching"
      variant="next"
    >
      {#snippet popupActions()}
        <RenderFor audience="authenticated">
          <MarkAsWatchedAction
            style="dropdown-item"
            type="episode"
            title={$spoilerFreeTitle}
            show={props.show}
            media={props.episode}
          />

          <ShareButton
            style="dropdown-item"
            title={episodeMetaInfo(props.episode, props.show.title)}
            urlOverride={UrlBuilder.episode(
              props.show.slug,
              props.episode.season,
              props.episode.number,
            )}
            source={{ id: "continue-watching-menu", type: "episode" }}
          />

          <DropAction
            style="dropdown-item"
            title={props.show.title}
            id={props.show.id}
            type="show"
          />

          {#if props.status === "hidden"}
            <RestoreAction
              style="dropdown-item"
              title={props.show.title}
              id={props.show.id}
            />
          {/if}
        </RenderFor>
      {/snippet}
    </EpisodeItem>
  </UpNextSwipe>
{:else}
  <MovieProgressItem
    movie={props.movie}
    playbackId={props.playbackId}
    {style}
  />
{/if}
