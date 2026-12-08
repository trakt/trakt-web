<script lang="ts">
  import AutoCloseButton from "$lib/components/buttons/AutoCloseButton.svelte";
  import { m } from "$lib/features/i18n/messages";
  import { fade } from "svelte/transition";
  import { hideSeasonalCover } from "$lib/features/theme/_internal/hideSeasonalCover.ts";
  import { delay } from "$lib/utils/timing/delay.ts";
  import { time } from "$lib/utils/timing/time.ts";
  import type { BaseSplashscreenProps } from "./BaseSplashscreenProps.ts";

  const {
    children,
    hasSplashScreen,
    onDismiss,
    closeColor,
  }: BaseSplashscreenProps = $props();

  const FADE_DURATION = time.seconds(0.15);

  const waitForFade = (node: HTMLElement) => {
    if (!node.getAnimations) return delay(FADE_DURATION);

    return Promise.allSettled(
      node.getAnimations().map(({ finished }) => finished),
    );
  };

  const revealOnceShown = (node: HTMLElement) => {
    requestAnimationFrame(() => waitForFade(node).then(hideSeasonalCover));
  };
</script>

{#if hasSplashScreen}
  <div
    class="trakt-seasonal-splash-screen"
    transition:fade={{ duration: FADE_DURATION }}
    {@attach revealOnceShown}
  >
    {@render children()}
    <div class="splash-close">
      <AutoCloseButton
        onclick={onDismiss}
        label={m.button_label_close()}
        style="flat"
        color={closeColor}
        --color-progress-ring="var(--shade-10)"
      />
    </div>
  </div>
{/if}

<style>
  .trakt-seasonal-splash-screen {
    position: fixed;
    z-index: var(--layer-top);

    top: 0;
    inset-inline-start: 0;
    width: 100vw;
    height: 100vh;

    display: flex;
    align-items: center;
    justify-content: center;

    background:
      radial-gradient(
        ellipse at 50% 40%,
        color-mix(in srgb, var(--purple-700) 45%, transparent) 0%,
        transparent 60%
      ),
      color-mix(in srgb, var(--shade-1000) 92%, transparent);

    .splash-close {
      position: absolute;
      left: 50%;
      transform: translateX(-50%);
      bottom: calc(env(safe-area-inset-bottom, 0) + var(--ni-48));

      display: flex;
      padding: var(--ni-6);

      border-radius: 50%;
      background: color-mix(in srgb, var(--shade-1000) 55%, transparent);
      backdrop-filter: blur(var(--ni-8));
      box-shadow: 0 var(--ni-4) var(--ni-16)
        color-mix(in srgb, var(--shade-1000) 45%, transparent);
    }
  }
</style>
