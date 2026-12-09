<script lang="ts">
  import SpotifyIcon from "$lib/components/icons/SpotifyIcon.svelte";
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import type { MediaEntry } from "$lib/requests/models/MediaEntry";
  import type { SoundtrackTrack } from "$lib/requests/models/SoundtrackTrack";
  import type { Snippet } from "svelte";
  import { fade } from "svelte/transition";
  import { createSpotifyPlayer } from "./createSpotifyPlayer.ts";
  import type { SpotifyPlaybackUpdate } from "./loadSpotifyIframeApi.ts";

  const {
    media,
    title,
    subtitle,
    track,
    playToken,
    isSticky = false,
    action,
    onPlaybackChange,
  }: {
    media: MediaEntry;
    // What the resting card says before Spotify takes over.
    title: string;
    subtitle: string;
    track: SoundtrackTrack | null;
    // Bumped on every row click so clicking the same row twice toggles
    // playback instead of being swallowed as "no change".
    playToken: number;
    // Pinned to the top of a scrolling list, as in the drawer.
    isSticky?: boolean;
    // Sits where Spotify draws its own play button, so the resting card and
    // the player share a control position.
    action?: Snippet;
    onPlaybackChange: (update: SpotifyPlaybackUpdate) => void;
  } = $props();

  // Spotify's card reflows after it reports ready, on every load. Release the
  // skeleton anyway if playback never reports in.
  const settleTimeout = 2500;
  // `playback_update` still fires for the outgoing track, so the first one
  // after a switch cannot be trusted as "settled".
  const settleDwell = 400;

  let host = $state<HTMLDivElement>();
  let isEmbedVisible = $state(false);
  let requestedToken = -1;
  let settleTimer: ReturnType<typeof setTimeout> | null = null;
  let dwellTimer: ReturnType<typeof setTimeout> | null = null;
  let sawUpdateWhileDwelling = false;

  function clearTimers() {
    if (settleTimer != null) {
      clearTimeout(settleTimer);
      settleTimer = null;
    }

    if (dwellTimer != null) {
      clearTimeout(dwellTimer);
      dwellTimer = null;
    }
  }

  function revealEmbed() {
    isEmbedVisible = true;
    clearTimers();
  }

  function coverEmbed() {
    isEmbedVisible = false;
    sawUpdateWhileDwelling = false;
    clearTimers();

    dwellTimer = setTimeout(() => {
      dwellTimer = null;

      if (sawUpdateWhileDwelling) {
        revealEmbed();
      }
    }, settleDwell);
    settleTimer = setTimeout(revealEmbed, settleTimeout);
  }

  function onPlaybackUpdate(update: SpotifyPlaybackUpdate) {
    if (dwellTimer != null) {
      sawUpdateWhileDwelling = true;
    } else {
      revealEmbed();
    }

    onPlaybackChange(update);
  }

  // Created at the stage's full height: Spotify lays its card out to the
  // frame it is given, compact at 80px and standard at 152px, and follows the
  // frame when it is resized later.
  const player = createSpotifyPlayer({
    height: "100%",
    onUpdate: onPlaybackUpdate,
  });

  const uri = $derived(
    track?.spotifyId ? `spotify:track:${track.spotifyId}` : null,
  );

  $effect(() => {
    const activeUri = uri;
    const token = playToken;

    if (!host) {
      return;
    }

    // Back to rest: the next request starts its track over.
    if (activeUri == null) {
      player.stop();
      return;
    }

    if (token === requestedToken) {
      return;
    }

    requestedToken = token;

    // A toggle never reflows the card, so the embed stays visible.
    if (player.request(host, activeUri)) {
      coverEmbed();
    }
  });

  $effect(() => () => {
    clearTimers();
    player.destroy();
  });
</script>

{#snippet spotifyGlyph()}
  <span class="cover-glyph" aria-hidden="true"><SpotifyIcon /></span>
{/snippet}

{#snippet artwork()}
  <img
    class="cover-artwork"
    src={media.cover.url.medium}
    alt=""
    loading="lazy"
    decoding="async"
  />
{/snippet}

<div
  class="trakt-soundtrack-stage"
  class:is-sticky={isSticky}
  class:has-action={action != null}
>
  <!-- One box for every state, so nothing moves between them. The frame keeps
       its layout throughout: Spotify never reports ready for a display:none
       iframe. -->
  <div class="stage-embed"><div bind:this={host}></div></div>

  {#if uri == null}
    <div class="stage-cover">
      {@render artwork()}
      <div class="cover-copy">
        <p class="cover-title bold ellipsis">{title}</p>
        <p class="cover-subtitle secondary ellipsis">{subtitle}</p>
      </div>
      {@render spotifyGlyph()}
      {#if action}
        <div class="cover-action">{@render action()}</div>
      {/if}
    </div>
  {:else if !isEmbedVisible}
    <div class="stage-cover" out:fade={{ duration: 150 }}>
      {@render artwork()}
      <div class="cover-copy cover-lines">
        <Skeleton width="70%" height="var(--ni-12)" />
        <Skeleton width="45%" height="var(--ni-10)" />
      </div>
      {@render spotifyGlyph()}
    </div>
  {/if}
</div>

<style lang="scss">
  /* Sized by its host through --soundtrack-stage-height; a size container so
     the resting card can switch between Spotify's two layouts with it. */
  .trakt-soundtrack-stage {
    container: soundtrack-stage / size;

    position: relative;

    height: var(
      --soundtrack-stage-height,
      var(--height-soundtrack-panel-compact)
    );

    border-radius: var(--border-radius-m);
  }

  .stage-embed {
    height: 100%;

    :global(iframe) {
      display: block;

      width: 100%;
      height: 100%;

      border: none;
      border-radius: var(--border-radius-m);
    }
  }

  /* Mirrors the geometry of Spotify's own card, so the swap reads as the
     card filling in rather than being replaced. Compact first: 64px art in an
     8px gutter, copy centred on it, glyph in the corner. Opaque, because the
     loaded embed can sit right behind it. */
  .stage-cover {
    --cover-art: var(--ni-64);
    --cover-gutter: var(--ni-8);

    position: absolute;
    inset: 0;

    display: flex;
    gap: var(--cover-gutter);
    align-items: flex-start;

    box-sizing: border-box;
    padding: var(--cover-gutter);

    background-color: color-mix(
      in srgb,
      var(--color-foreground) 6%,
      var(--color-card-background)
    );
    border-radius: var(--border-radius-m);
  }

  .cover-artwork {
    flex: none;

    width: var(--cover-art);
    height: var(--cover-art);

    object-fit: cover;

    background-color: var(--color-background);
    border-radius: var(--border-radius-s);
  }

  .cover-copy {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: var(--ni-2);
    justify-content: center;
    min-width: 0;
    height: var(--cover-art);
    /* Clears the glyph, and the action below it when there is one. */
    padding-inline-end: var(--ni-24);

    :global(p) {
      margin: 0;
    }
  }

  .has-action .cover-copy {
    padding-inline-end: var(--ni-44);
  }

  .cover-lines {
    gap: var(--ni-8);
  }

  .cover-subtitle {
    font-size: var(--font-size-text-small);
  }

  .cover-glyph {
    position: absolute;
    inset-block-start: var(--cover-gutter);
    inset-inline-end: var(--cover-gutter);

    display: inline-flex;

    width: var(--ni-16);
    height: var(--ni-16);

    color: var(--color-text-secondary);

    :global(svg) {
      width: 100%;
      height: 100%;
    }
  }

  .cover-action {
    position: absolute;
    inset-block-end: var(--cover-gutter);
    inset-inline-end: var(--ni-10);

    display: flex;
  }

  /* Spotify's standard card: 96px art in a 12px gutter, top-aligned, with
     its controls along the bottom. */
  @container soundtrack-stage (min-height: 7.5rem) {
    .stage-cover {
      --cover-art: var(--ni-96);
      --cover-gutter: var(--ni-12);
    }

    .cover-title {
      font-size: var(--ni-16);
    }

    .cover-subtitle {
      font-size: var(--font-size-text);
    }

    .cover-glyph {
      width: var(--ni-24);
      height: var(--ni-24);
    }

    .has-action .cover-copy {
      padding-inline-end: var(--ni-24);
    }

    .cover-action {
      inset-inline-end: var(--ni-14);
    }
  }

  /* Above the list rather than beside it, so it has to survive the list
     scrolling past. Flush to the top of the scrollport and opaque edge to
     edge: it floats over the list, so a rounded corner, a shadow or an
     offset band all read as rows sliding through the bar. */
  .trakt-soundtrack-stage.is-sticky {
    position: sticky;
    inset-block-start: 0;
    z-index: var(--layer-base);

    background-color: var(--color-background);
    border-radius: 0;

    .stage-cover {
      background-color: var(--color-card-background);
      /* Square against the top edge. The lift is cast downward only - the
         negative spread cancels the offset, so nothing paints above the bar
         where the list would show through it. */
      border-start-start-radius: 0;
      border-start-end-radius: 0;
      box-shadow: 0 var(--ni-8) var(--ni-16) calc(-1 * var(--ni-8))
        color-mix(in srgb, var(--color-shadow) 45%, transparent);
    }
  }
</style>
