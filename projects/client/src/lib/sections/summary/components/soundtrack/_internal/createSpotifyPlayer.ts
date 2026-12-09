import {
  loadSpotifyIframeApi,
  type SpotifyEmbedController,
  type SpotifyPlaybackUpdate,
} from './loadSpotifyIframeApi.ts';

type SpotifyPlayerParams = {
  height: string;
  onUpdate: (update: SpotifyPlaybackUpdate) => void;
};

/**
 * One Spotify embed, created on the first request. Asking for the URI that is
 * already loaded toggles it; any other URI replaces it.
 */
export function createSpotifyPlayer({ height, onUpdate }: SpotifyPlayerParams) {
  let controller: SpotifyEmbedController | null = null;
  let isAttaching = false;
  let wantedUri: string | null = null;

  function attach(host: HTMLElement, uri: string) {
    isAttaching = true;

    loadSpotifyIframeApi().then((api) => {
      api.createController(host, { uri, width: '100%', height }, (created) => {
        controller = created;
        isAttaching = false;

        created.addListener('ready', () => created.play());
        created.addListener('playback_update', ({ data }) => {
          // The outgoing track keeps reporting for a moment after a switch.
          if (data.playingURI != null && data.playingURI !== wantedUri) {
            return;
          }

          onUpdate(data);
        });

        // Another row was picked while the embed was still being created.
        if (wantedUri != null && wantedUri !== uri) {
          created.loadUri(wantedUri);
        }
      });
    });
  }

  /** Resolves to `true` when the request switched tracks, `false` on a toggle. */
  function request(host: HTMLElement, uri: string): boolean {
    if (uri === wantedUri) {
      controller?.togglePlay();
      return false;
    }

    wantedUri = uri;

    if (controller != null) {
      controller.loadUri(uri);
      controller.play();
      return true;
    }

    if (!isAttaching) {
      attach(host, uri);
    }

    return true;
  }

  /** Pauses, and forgets the URI so the next request starts it over. */
  function stop() {
    controller?.pause();
    wantedUri = null;
  }

  function destroy() {
    controller?.destroy();
    controller = null;
  }

  return { request, stop, destroy };
}
