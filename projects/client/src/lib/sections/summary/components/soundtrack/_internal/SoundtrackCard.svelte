<script lang="ts">
  import CaretRightIcon from "$lib/components/icons/CaretRightIcon.svelte";
  import PlayArrowIcon from "$lib/components/icons/PlayArrowIcon.svelte";
  import SpotifyIcon from "$lib/components/icons/SpotifyIcon.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent";
  import { useTrack } from "$lib/features/analytics/useTrack";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { MediaEntry } from "$lib/requests/models/MediaEntry";
  import type { SoundtrackTrack } from "$lib/requests/models/SoundtrackTrack";
  import { SummaryDrawers } from "$lib/sections/summary/SummaryDrawers.ts";
  import { summaryDrawerNavigation } from "$lib/sections/summary/summaryDrawerNavigation.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import type { SpotifyPlaybackUpdate } from "./loadSpotifyIframeApi.ts";
  import SoundtrackStage from "./SoundtrackStage.svelte";
  import SoundtrackTrackRow from "./SoundtrackTrackRow.svelte";
  import type { SoundtrackSummary } from "./toSoundtrackSummary.ts";

  const {
    media,
    tracks,
    summary,
    hasMore,
  }: {
    media: MediaEntry;
    tracks: ReadonlyArray<SoundtrackTrack>;
    // Describes the whole soundtrack, not the rows on screen.
    summary: SoundtrackSummary;
    hasMore: boolean;
  } = $props();

  const { track: trackPlay } = useTrack(AnalyticsEvent.Soundtrack);
  const { track: trackDrilldown } = useTrack(AnalyticsEvent.Drilldown);
  const { buildDrawerLink } = summaryDrawerNavigation();

  let selectedKey = $state<string | null>(null);
  let playToken = $state(0);
  let playback = $state<SpotifyPlaybackUpdate>({ isPaused: true });

  const playableTracks = $derived(
    tracks.filter((track) => Boolean(track.spotifyId)),
  );
  const selected = $derived(
    tracks.find((track) => track.key === selectedKey) ?? null,
  );
  const progress = $derived(
    playback.duration
      ? Math.min((playback.position ?? 0) / playback.duration, 1)
      : 0,
  );
  const playableRatio = $derived(
    m.text_soundtrack_playable_ratio({
      playable: summary.playable,
      total: summary.total,
    }),
  );
  // No album id comes with the credits, so this opens the track the player
  // is on, or the first one it would play.
  const spotifyHref = $derived.by(() => {
    const target = selected ?? playableTracks.at(0);

    return target?.spotifyId
      ? UrlBuilder.external.spotify.track(target.spotifyId)
      : null;
  });

  function select(track: SoundtrackTrack, isAutomatic = false) {
    if (track.key !== selectedKey) {
      playback = { isPaused: true };

      // `matchedOn` rides the play event instead of the row: it measures our
      // matcher, not the music, so it is a QA signal rather than a label.
      if (!isAutomatic) {
        trackPlay({
          source: "soundtrack-summary",
          position: track.position,
          matched_on: track.matchedOn ?? "unknown",
        });
      }
    }

    selectedKey = track.key;
    playToken += 1;
  }

  // A finished preview hands over to the next playable row on screen; after
  // the last one the card goes back to rest.
  function playNext() {
    const index = playableTracks.findIndex(
      (track) => track.key === selectedKey,
    );
    const next = index < 0 ? null : playableTracks.at(index + 1);

    if (!next) {
      selectedKey = null;
      playback = { isPaused: true };
      return;
    }

    select(next, true);
  }

  function onPlaybackChange(update: SpotifyPlaybackUpdate) {
    playback = update;

    // Spotify never reports a finished preview as paused; it parks the
    // position on the duration instead.
    const { position = 0, duration = 0 } = update;

    if (duration > 0 && position >= duration) {
      playNext();
    }
  }

  function onPlay(track: SoundtrackTrack) {
    if (track.spotifyId) {
      select(track);
    }
  }

  function playAll() {
    const first = playableTracks.at(0);

    if (!first) {
      return;
    }

    // Already sounding: a second press would pause it instead.
    if (first.key === selectedKey && !playback.isPaused) {
      return;
    }

    select(first);
  }
</script>

{#snippet playAllAction()}
  <button
    class="stage-play-all"
    type="button"
    aria-label={m.button_text_play_all()}
    onclick={playAll}
  >
    <PlayArrowIcon />
  </button>
{/snippet}

<div class="trakt-soundtrack-card">
  <div class="card-surface">
    <div class="card-glow" aria-hidden="true">
      <img
        class="glow-art"
        src={media.cover.url.thumb}
        alt=""
        loading="lazy"
        decoding="async"
      />
    </div>

    <div class="card-panel">
      <!-- Spotify's own card once something plays; until then a resting card
           drawn to the same geometry. -->
      <div class="panel-stage">
        <SoundtrackStage
          {media}
          title={media.title}
          subtitle={playableRatio}
          track={selected}
          {playToken}
          action={playableTracks.length > 0 ? playAllAction : undefined}
          {onPlaybackChange}
        />
      </div>

      {#if playableTracks.length > 0}
        <div class="panel-actions">
          <button class="action-pill" type="button" onclick={playAll}>
            <PlayArrowIcon />
            <span class="pill-label bold">{m.button_text_play_all()}</span>
          </button>

          {#if spotifyHref}
            <Link
              href={spotifyHref}
              target="_blank"
              rel="noopener noreferrer"
              color="inherit"
            >
              <SpotifyIcon />
              <span class="pill-label bold">
                {m.button_text_open_in_spotify()}
              </span>
            </Link>
          {/if}
        </div>

        <p class="panel-caption secondary ellipsis">
          {#if selected}
            {media.title} &middot; {playableRatio}
          {:else}
            {m.text_soundtrack_pick_a_track()}
          {/if}
        </p>
      {/if}
    </div>

    <ul class="card-list">
      {#each tracks as track, index (track.key)}
        <SoundtrackTrackRow
          {track}
          number={index + 1}
          isActive={track.key === selectedKey}
          isPaused={playback.isPaused}
          progress={track.key === selectedKey ? progress : 0}
          {onPlay}
        />
      {/each}
    </ul>

    {#if hasMore}
      <div class="card-more">
        <Link
          {...buildDrawerLink(SummaryDrawers.Soundtrack)}
          color="inherit"
          onclick={() => trackDrilldown({ source: "soundtrack" })}
        >
          <span class="more-label bold">
            {m.button_text_see_all_tracks({ count: summary.total })}
          </span>
          <CaretRightIcon />
        </Link>
      </div>
    {/if}
  </div>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  /* Player beside the list only when the card itself has room for both: the
     summary column is far narrower than the viewport at small desktop widths,
     and a 400px player there leaves the tracks a sliver. 48rem is the panel
     plus a list that still fits a song title. */
  $split-width: 48rem;

  /* Tablet always has the room: the card spans the page, so it splits there
     however the container happens to measure. */
  @mixin when-split {
    @container soundtrack-card (min-width: #{$split-width}) {
      @content;
    }

    @include for-tablet-lg {
      @content;
    }
  }

  .trakt-soundtrack-card {
    container: soundtrack-card / inline-size;
  }

  .card-surface {
    position: relative;

    display: flex;
    flex-direction: column;

    overflow: hidden;

    background-color: var(--color-card-background);
    border: var(--border-thickness-xxs) solid var(--color-border);
    border-radius: var(--border-radius-l);

    @include when-split {
      display: grid;
      grid-template-columns: var(--width-soundtrack-panel) minmax(0, 1fr);

      border-radius: var(--border-radius-l);
    }
  }

  /* The artwork again, blurred into ambient light behind the panel. */
  .card-glow {
    position: absolute;
    inset: 0;

    overflow: hidden;

    pointer-events: none;

    /* Fades the glow out before it reaches the track list. A mask rather
       than an overlay: the blur spills past any box drawn over it. */
    @include when-split {
      --glow-fade-direction: to right;

      mask-image: linear-gradient(
        var(--glow-fade-direction),
        #000 0,
        #000 var(--ni-280),
        transparent var(--ni-640)
      );

      &:dir(rtl) {
        --glow-fade-direction: to left;
      }
    }
  }

  .glow-art {
    position: absolute;
    inset-block-start: calc(-1 * var(--ni-136));
    inset-inline-start: calc(-1 * var(--ni-60));

    width: var(--ni-480);
    height: var(--ni-340);

    object-fit: cover;

    opacity: 0.45;
    filter: blur(var(--ni-72)) saturate(1.3);

    @include when-split {
      inset-block-start: calc(-1 * var(--ni-120));
      inset-inline-start: calc(-1 * var(--ni-80));

      width: var(--ni-640);
      height: var(--ni-640);

      opacity: 0.42;
      filter: blur(var(--ni-88)) saturate(1.3);
    }
  }

  .card-panel {
    position: relative;

    display: flex;
    flex-direction: column;
    gap: var(--ni-22);

    padding: var(--ni-16);

    @include when-split {
      padding: var(--ni-32);
    }
  }

  /* Spotify's compact card while stacked, its standard card beside the
     list. */
  .panel-stage {
    --soundtrack-stage-height: var(--height-soundtrack-panel-compact);

    @include when-split {
      --soundtrack-stage-height: var(--height-soundtrack-panel);
    }
  }

  @mixin play-fill {
    color: var(--color-soundtrack-play-foreground);

    background-color: var(--color-soundtrack-play-background);

    @include for-mouse {
      &:hover {
        background-color: color-mix(
          in srgb,
          var(--color-soundtrack-play-background) 85%,
          transparent
        );
      }
    }
  }

  /* Drawn like Spotify's own play button, in the spot it will occupy. The
     pills do the job beside the list, so this one is stacked-only. */
  .stage-play-all {
    position: relative;

    display: inline-flex;
    align-items: center;
    justify-content: center;

    box-sizing: border-box;
    width: var(--ni-32);
    height: var(--ni-32);
    padding: 0;

    color: var(--color-card-background);

    background-color: var(--color-text-primary);
    border: none;
    border-radius: 50%;

    cursor: pointer;

    :global(svg) {
      width: var(--ni-24);
      height: var(--ni-24);
    }

    /* A 44px target around the 32px disc. */
    &::before {
      content: "";

      position: absolute;
      inset: calc(-1 * var(--ni-6));
    }

    &:focus-visible {
      outline: var(--border-thickness-xs) solid var(--color-soundtrack-accent);
      outline-offset: var(--ni-2);
    }

    @include when-split {
      display: none;
    }
  }

  .panel-actions,
  .panel-caption {
    display: none;
  }

  /* Phone stacks album, buttons, then tracks: the buttons stand in for the
     play disc on the player. */
  @include for-tablet-sm-and-below {
    .panel-actions {
      display: flex;
      flex-wrap: wrap;
      gap: var(--ni-10);
    }

    .stage-play-all {
      display: none;
    }
  }

  @include when-split {
    .panel-actions {
      display: flex;
      gap: var(--ni-10);
    }

    .panel-caption {
      display: block;

      margin-block-start: auto;
    }
  }

  @mixin pill {
    display: inline-flex;
    flex: none;
    gap: var(--ni-8);
    align-items: center;

    box-sizing: border-box;
    height: var(--ni-40);

    font: inherit;
    white-space: nowrap;
    text-decoration: none;

    border-radius: var(--border-radius-xl);

    cursor: pointer;

    transition: background-color var(--transition-increment) ease-in-out;

    &:focus-visible {
      outline: var(--border-thickness-xs) solid var(--color-soundtrack-accent);
      outline-offset: var(--ni-2);
    }
  }

  .action-pill {
    @include pill;
    @include play-fill;

    padding-inline: var(--ni-14) var(--ni-18);

    border: none;

    :global(svg) {
      width: var(--ni-24);
      height: var(--ni-24);
      margin-inline: calc(-1 * var(--ni-4));
    }
  }

  /* The Spotify pill is a Link; anchored to the card root to outrank the
     Link's own display and underline. */
  .trakt-soundtrack-card .panel-actions :global(.trakt-link) {
    @include pill;

    padding-inline: var(--ni-12) var(--ni-16);

    color: var(--color-text-primary);

    background-color: color-mix(
      in srgb,
      var(--color-foreground) 4%,
      transparent
    );
    border: var(--border-thickness-xxs) solid var(--color-border);

    :global(svg) {
      width: var(--ni-20);
      height: var(--ni-20);
    }

    @include for-mouse {
      &:hover {
        background-color: color-mix(
          in srgb,
          var(--color-foreground) 8%,
          transparent
        );
      }
    }
  }

  .pill-label {
    color: inherit;
  }

  .card-list {
    position: relative;

    display: flex;
    flex-direction: column;

    margin: 0;
    padding-block: 0 var(--ni-6);
    padding-inline: var(--ni-6);

    list-style: none;

    @include when-split {
      padding-block: var(--ni-12);
      padding-inline: var(--ni-8) var(--ni-16);
    }
  }

  .card-more {
    position: relative;

    border-block-start: var(--border-thickness-xxs) solid var(--color-border);

    @include when-split {
      display: none;
    }
  }

  .trakt-soundtrack-card .card-more :global(.trakt-link) {
    display: flex;
    gap: var(--ni-6);
    align-items: center;
    justify-content: center;

    height: var(--ni-48);

    text-decoration: none;

    :global(svg) {
      width: var(--ni-12);
      height: var(--ni-12);
    }
  }
</style>
