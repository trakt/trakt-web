<script lang="ts">
  import ShareButton from "$lib/components/buttons/share/ShareButton.svelte";
  import { delightAnnouncements } from "$lib/features/delight/delightAnnouncements.ts";
  import { nextEpisodeSlide } from "$lib/features/delight/nextEpisodeSlide.ts";
  import { m } from "$lib/features/i18n/messages.ts";
  import { useSpoilerFreeEpisodeTitle } from "$lib/features/spoilers/useSpoilerFreeEpisodeTitle.ts";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import type { EpisodeProgressEntry } from "$lib/requests/models/EpisodeProgressEntry";
  import type { MovieProgressEntry } from "$lib/requests/models/MovieProgressEntry";
  import type { ShowEntry } from "$lib/requests/models/ShowEntry";
  import RestoreAction from "$lib/sections/media-actions/restore/RestoreAction.svelte";
  import { of } from "rxjs";
  import { untrack } from "svelte";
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

  const announceNext = () =>
    delightAnnouncements.next(
      m.text_delight_announce_next_up({
        title: untrack(() => $spoilerFreeTitle),
      }),
    );
</script>

{#if "episode" in props}
  <UpNextSwipe
    target={{ type: "episode", media: props.episode, show: props.show }}
    show={props.show}
    {style}
  >
    {@const showId = props.show.id}
    {@const episodeId = props.episode.id}
    <div
      class="trakt-up-next-slide"
      {@attach nextEpisodeSlide({
        showId,
        episodeId,
        onNext: announceNext,
      })}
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
    </div>
  </UpNextSwipe>
{:else}
  <MovieProgressItem
    movie={props.movie}
    playbackId={props.playbackId}
    {style}
  />
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-up-next-slide {
    display: contents;

    & > :global(*),
    & > :global(svelte-css-wrapper > *) {
      scroll-snap-align: start;

      @include for-mobile() {
        scroll-snap-align: unset;
      }
    }

    &:is(:first-child, :last-child) > :global(*),
    &:is(:first-child, :last-child) > :global(svelte-css-wrapper > *) {
      scroll-snap-align: end;

      @include for-mobile() {
        scroll-snap-align: unset;
      }
    }
  }
</style>
