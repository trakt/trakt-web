<script lang="ts">
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag";
  import * as m from "$lib/features/i18n/messages";
  import RenderForFeature from "$lib/guards/RenderForFeature.svelte";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import { isLivingPosterAvailable } from "../_internal/isLivingPosterAvailable";
  import { toFullScreenPosterView } from "../_internal/toFullScreenPosterView";
  import type { LivingPosterTarget } from "../models/LivingPosterTarget";
  import LivingPoster from "./LivingPoster.svelte";

  const {
    target,
    poster,
  }: {
    target: LivingPosterTarget | null | undefined;
    poster: { src: string; alt: string } | null | undefined;
  } = $props();

  const isReducedMotion = useMedia(WellKnownMediaQuery.reducedMotion);

  const view = $derived.by(() => {
    const isReduced = $isReducedMotion;
    if (!target) return null;

    return isLivingPosterAvailable(target).then((isAvailable) =>
      toFullScreenPosterView({ isAvailable, isReducedMotion: isReduced }),
    );
  });

  let isSettled = $state(false);
</script>

<div class="trakt-full-screen-living-poster">
  <div class="full-screen-poster-still" class:is-settled={isSettled}>
    {#if poster}
      <CrossOriginImage src={poster.src} alt={poster.alt} loading="eager" />
    {/if}
  </div>

  <RenderForFeature flag={FeatureFlag.LivingPoster} audience="director">
    {#snippet enabled()}
      {#if target && view}
        {#await view then resolved}
          {#if resolved === "live"}
            <LivingPoster
              {target}
              onsettledchange={(settled) => (isSettled = settled)}
            />
          {:else if resolved === "reduced-motion"}
            <p class="full-screen-poster-note small">
              {m.text_living_poster_reduced_motion()}
            </p>
          {:else}
            <p class="full-screen-poster-note small">
              {m.text_living_poster_unavailable()}
            </p>
          {/if}
        {/await}
      {/if}
    {/snippet}

    <p class="full-screen-poster-note small">
      {m.text_living_poster_unavailable()}
    </p>
  </RenderForFeature>
</div>

<style>
  .trakt-full-screen-living-poster {
    --poster-aspect-ratio: 2 / 3;

    position: relative;
    width: min(100vw, calc(100dvh * 2 / 3));
    aspect-ratio: var(--poster-aspect-ratio);
  }

  .full-screen-poster-still {
    position: absolute;
    inset: 0;

    &.is-settled {
      opacity: 0;
    }

    :global(img) {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      border-radius: var(--border-radius-xxl);
      box-shadow: var(--shadow-raised);
    }
  }

  .full-screen-poster-note {
    position: absolute;
    z-index: var(--layer-raised);
    inset-inline: var(--gap-m);
    inset-block-end: var(--gap-m);

    margin: 0;
    padding: var(--gap-xs) var(--gap-s);
    border-radius: var(--border-radius-m);
    text-align: center;

    color: var(--shade-10);
    background: color-mix(in srgb, var(--shade-1000) 72%, transparent);
  }
</style>
