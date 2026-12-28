<script lang="ts">
  import { asset } from "$app/paths";
  import { time } from "$lib/utils/timing/time";
  import { createPlyr } from "./_internal/createPlyr.ts";
  import { createPlayerContext } from "./_internal/createYoutubePlayerContext.ts";

  const { embedId, isLoading, shouldAutoplay } = createPlayerContext();
  const { children } = $props();

  function initializePlyr(node: HTMLElement) {
    const autoplay = $shouldAutoplay;
    let destroyed = false;
    let cleanup: (() => void) | null = null;

    const options: Plyr.Options = {
      controls: ["play", "progress", "current-time", "mute", "fullscreen"],
      iconUrl: asset("/plyr/plyr.svg"),
      /**
       * Reference the icon sprite via an external `<use>` instead of letting
       * Plyr XHR-fetch and inline it. Plyr's sprite loader throws
       * `new Error(xhr.status)` from the XHR `error` listener (uncaught, outside
       * its own try/catch), so any network-layer failure surfaces as an
       * uncaught `Error: 0` and escalates to the full-page error screen.
       */
      loadSprite: false,
      autoplay,
      fullscreen: {
        enabled: true,
        fallback: true,
        iosNative: true,
      },
      quality: {
        default: 1080,
        forced: true,
        options: [720, 1080],
      },
    };

    isLoading.next(true);

    void createPlyr(node, options)
      .then((instance) => {
      if (destroyed) {
        instance.destroy();
        return;
      }

      const handlePauseVideo = () => {
        shouldAutoplay.next(false);
      };
      const handleExitVideo = () => {
        instance.stop();
        embedId.next(null);
        handlePauseVideo();
      };
      /**
       * `instance.fullscreen.enter()` calls `Element.requestFullscreen` under
       * the hood. Safari rejects that promise with `TypeError: Cannot request
       * fullscreen without transient activation` once the originating user
       * gesture has expired (any awaited microtask is enough). Plyr does not
       * surface the promise, so we both gate on `navigator.userActivation`
       * before calling and `await` to absorb a rejection if a future Plyr
       * version starts returning it.
       */
      const enterFullscreenSafely = async () => {
        if (navigator.userActivation?.isActive === false) return;

        try {
          await instance.fullscreen.enter();
        } catch {
          // user activation expired - render inline instead
        }
      };

      const handleReady = () => {
        isLoading.next(false);

        if (autoplay) {
          void enterFullscreenSafely();
          instance.play();
        }
      };
      const handlePreloadPlay = async (play: boolean) => {
        if (!play) return;

        /**
         * On iOS the ready event might have not fired yet, so we need to wait
         */
        while (isLoading.value) {
          await new Promise((resolve) => setTimeout(resolve, time.fps(24)));
          if (destroyed) return;
        }

        await enterFullscreenSafely();
        try {
          await instance.play();
        } catch {
          handlePauseVideo();
        }
      };

      /** BEGIN: iOS does not emit */
      instance.on("exitfullscreen", handleExitVideo);
      /** END: iOS does not emit */

      instance.on("pause", handlePauseVideo);
      instance.on("ended", handleExitVideo);
      instance.on("ready", handleReady);
      const teardownPreloadPlay = shouldAutoplay.subscribe(handlePreloadPlay);

      cleanup = () => {
        instance.off("exitfullscreen", handleExitVideo);
        instance.off("pause", handlePauseVideo);
        instance.off("ended", handleExitVideo);
        instance.off("ready", handleReady);
        teardownPreloadPlay.unsubscribe();
        instance.destroy();
      };
    })
    .catch(() => {
      isLoading.next(false);
    });

    return {
      destroy() {
        destroyed = true;
        cleanup?.();
      },
    };
  }
</script>

<div
  style="position: absolute; top: -100dvh; left: -100dvw; width: 0; height: 0; overflow: hidden;"
>
  {#key $embedId}
    {#if $embedId}
      <div use:initializePlyr>
        <iframe
          title="Trakt Video Player"
          src="https://www.youtube.com/embed/{$embedId}?playsinline=0&enablejsapi=1&title=false"
          allowfullscreen
          allowtransparency
          allow="autoplay"
        >
        </iframe>
      </div>
    {/if}
  {/key}
</div>

{@render children()}
