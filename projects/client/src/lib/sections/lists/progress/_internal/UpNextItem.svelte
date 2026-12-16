<script lang="ts">
  import HoverStripEdge from "$lib/sections/lists/components/HoverStripEdge.svelte";
  import { useLargeScreenCards } from "$lib/features/large-screen-cards/useLargeScreenCards.ts";
  import { useSpoilerFreeEpisodeTitle } from "$lib/features/spoilers/useSpoilerFreeEpisodeTitle.ts";
  import { resolveItemCardStyle } from "$lib/sections/lists/utils/resolveItemCardStyle.ts";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import type { EpisodeProgressEntry } from "$lib/requests/models/EpisodeProgressEntry";
  import type { MovieProgressEntry } from "$lib/requests/models/MovieProgressEntry";
  import type { ShowEntry } from "$lib/requests/models/ShowEntry";
  import RestoreAction from "$lib/sections/media-actions/restore/RestoreAction.svelte";
  import { of } from "rxjs";
  import DropAction from "$lib/sections/media-actions/drop/DropAction.svelte";
  import MarkAsWatchedAction from "$lib/sections/media-actions/mark-as-watched/MarkAsWatchedAction.svelte";
  import CoreMenuActions from "$lib/sections/media-actions/share/CoreMenuActions.svelte";
  import { episodeMetaInfo } from "$lib/utils/intl/episodeMetaInfo";
  import EpisodeItem from "../../components/EpisodeItem.svelte";
  import ContinueWatchingCard from "./ContinueWatchingCard.svelte";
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

  const isLargeScreenCards = useLargeScreenCards();
  const isCoverCard = $derived(
    resolveItemCardStyle(style, $isLargeScreenCards) === "cover",
  );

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
  {#snippet popupActions()}
    <RenderFor audience="authenticated">
      <HoverStripEdge edge="start" />
      <MarkAsWatchedAction
        style="dropdown-item"
        type="episode"
        title={$spoilerFreeTitle}
        show={props.show}
        media={props.episode}
      />
      <HoverStripEdge edge="end" />

      <CoreMenuActions
        title={$spoilerFreeTitle}
        metaInfo={episodeMetaInfo(props.episode, props.show.title)}
        source="up-next-menu"
        listTarget={{ type: "episode", media: props.episode }}
        shareTarget={{
          type: "episode",
          showSlug: props.show.slug,
          season: props.episode.season,
          episode: props.episode.number,
        }}
      />

      {#if props.status === "hidden"}
        <RestoreAction
          style="dropdown-item"
          title={props.show.title}
          id={props.show.id}
        />
      {/if}

      <DropAction
        style="dropdown-item"
        title={props.show.title}
        id={props.show.id}
        type="show"
      />
    </RenderFor>
  {/snippet}

  {#snippet episodeItem()}
    <EpisodeItem
      episode={props.episode}
      media={props.show}
      status={props.status}
      {style}
      source="continue-watching"
      variant="next"
      {popupActions}
    />
  {/snippet}

  <UpNextSwipe
    target={{ type: "episode", media: props.episode, show: props.show }}
    show={props.show}
    {style}
  >
    <!-- The redesigned card is drawn wherever the item is a cover card - the
         home row and its View All - on the wider screens; phones keep the
         stock card until their layout is designed. -->
    {#if isCoverCard}
      <RenderFor audience="all" device={["tablet-sm", "tablet-lg", "desktop"]}>
        <ContinueWatchingCard
          episode={props.episode}
          show={props.show}
          status={props.status}
          {popupActions}
        />
      </RenderFor>
      <RenderFor audience="all" device={["mobile"]}>
        {@render episodeItem()}
      </RenderFor>
    {:else}
      {@render episodeItem()}
    {/if}
  </UpNextSwipe>
{:else}
  <MovieProgressItem
    movie={props.movie}
    playbackId={props.playbackId}
    {style}
  />
{/if}
