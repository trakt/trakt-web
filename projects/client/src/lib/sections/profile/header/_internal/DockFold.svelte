<script lang="ts">
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import type { Snippet } from "svelte";
  import type { TransitionConfig } from "svelte/transition";

  const DOCK_RISE_MS = 360;
  const DOCK_FADE_MS = 240;
  const DOCK_RISE_PX = 14;

  const {
    isVisible,
    tierStyle,
    children,
  }: { isVisible: boolean; tierStyle: string; children: Snippet } = $props();

  const isReducedMotion = useMedia(WellKnownMediaQuery.reducedMotion);

  // Opacity settles in 240ms while the 14px rise takes 360ms, both on the
  // header's ease-out curve. Reduced motion keeps only the fade.
  function fold(_: Element): TransitionConfig {
    const ease = (t: number) => 1 - (1 - t) ** 3;

    return {
      duration: $isReducedMotion ? DOCK_FADE_MS : DOCK_RISE_MS,
      css: (t) => {
        const opacity = Math.min(1, (t * DOCK_RISE_MS) / DOCK_FADE_MS);
        const rise = $isReducedMotion ? 0 : (1 - ease(t)) * DOCK_RISE_PX;
        return `opacity: ${opacity}; transform: translateY(${rise}px);`;
      },
    };
  }
</script>

{#if isVisible}
  <div class="trakt-dock-fold" style={tierStyle} transition:fold>
    {@render children()}
  </div>
{/if}

<style>
  .trakt-dock-fold {
    display: flex;
    align-items: center;
    min-inline-size: 0;
  }
</style>
