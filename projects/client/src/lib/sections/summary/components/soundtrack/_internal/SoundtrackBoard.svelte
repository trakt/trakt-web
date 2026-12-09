<script lang="ts">
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent";
  import { useTrack } from "$lib/features/analytics/useTrack";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { MediaEntry } from "$lib/requests/models/MediaEntry";
  import type { SoundtrackTrack } from "$lib/requests/models/SoundtrackTrack";
  import { whenInViewport } from "$lib/utils/actions/whenInViewport.ts";
  import type { SpotifyPlaybackUpdate } from "./loadSpotifyIframeApi.ts";
  import SoundtrackStage from "./SoundtrackStage.svelte";
  import SoundtrackTrackRow from "./SoundtrackTrackRow.svelte";
  import type { SoundtrackSummary } from "./toSoundtrackSummary.ts";

  // A show aggregates every episode, so this list runs to several hundred
  // rows. Reveal it in chunks as the reader reaches the end of one.
  const chunkSize = 50;

  const {
    media,
    tracks,
    summary,
    source,
  }: {
    media: MediaEntry;
    tracks: ReadonlyArray<SoundtrackTrack>;
    summary: SoundtrackSummary;
    source: string;
  } = $props();

  const { track: trackEvent } = useTrack(AnalyticsEvent.Soundtrack);

  let selectedKey = $state<string | null>(null);
  let playToken = $state(0);
  let playback = $state<SpotifyPlaybackUpdate>({ isPaused: true });
  let revealedCount = $state(chunkSize);

  const visibleTracks = $derived(tracks.slice(0, revealedCount));
  const hasHiddenTracks = $derived(revealedCount < tracks.length);

  function revealNextChunk() {
    revealedCount = Math.min(revealedCount + chunkSize, tracks.length);
  }

  const hasPlayableRow = $derived(
    tracks.some((track) => Boolean(track.spotifyId)),
  );
  const selected = $derived(
    tracks.find((track) => track.key === selectedKey) ?? null,
  );
  const progress = $derived(
    playback.duration
      ? Math.min((playback.position ?? 0) / playback.duration, 1)
      : 0,
  );

  function onPlay(track: SoundtrackTrack) {
    if (track.key !== selectedKey) {
      playback = { isPaused: true };
    }

    selectedKey = track.key;
    playToken += 1;

    // `matchedOn` rides the play event instead of the row: it measures our
    // matcher, not the music, so it is a QA signal rather than a label.
    trackEvent({
      source,
      position: track.position,
      matched_on: track.matchedOn ?? "unknown",
    });
  }
</script>

<div class="trakt-soundtrack-board">
  {#if hasPlayableRow}
    <SoundtrackStage
      {media}
      title={summary.credit ?? media.title}
      subtitle={m.text_soundtrack_playable_ratio({
        playable: summary.playable,
        total: summary.total,
      })}
      track={selected}
      {playToken}
      isSticky
      onPlaybackChange={(update) => (playback = update)}
    />
  {/if}

  <ul class="board-list">
    {#each visibleTracks as track, index (track.key)}
      <SoundtrackTrackRow
        {track}
        number={index + 1}
        isActive={selectedKey === track.key}
        isPaused={playback.isPaused}
        progress={selectedKey === track.key ? progress : 0}
        {onPlay}
      />
    {/each}
  </ul>

  {#if hasHiddenTracks}
    <!-- Outside the list so the list box stays exactly as tall as its rows,
         and keyed so each chunk gets a fresh element: `whenInViewport` is
         one-shot and stops observing after it fires. -->
    {#key revealedCount}
      <div class="board-sentinel" use:whenInViewport={revealNextChunk}></div>
    {/key}
  {/if}
</div>

<style lang="scss">
  .trakt-soundtrack-board {
    display: flex;
    flex-direction: column;
    gap: var(--ni-8);
  }

  .board-sentinel {
    flex: none;
    height: 1px;
  }

  .board-list {
    display: flex;
    flex-direction: column;

    margin: 0;
    padding: var(--ni-6);

    list-style: none;

    background-color: var(--color-card-background);
    border-radius: var(--border-radius-m);
    /* Same lift every card gets - without it the surface is invisible against
       the light-theme page. */
    box-shadow: var(--shadow-base);
  }
</style>
