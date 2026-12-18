<script lang="ts">
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag";
  import { useFeatureFlag } from "$lib/features/feature-flag/useFeatureFlag";
  import * as m from "$lib/features/i18n/messages";
  import { whenInViewport } from "$lib/utils/actions/whenInViewport";
  import type { Snippet } from "svelte";
  import { fitScene } from "./fitScene";
  import { whenRevealed } from "./whenRevealed";

  const {
    id,
    index,
    kicker,
    title,
    lead,
    children,
  }: {
    id: string;
    index: number;
    kicker: string;
    title: string;
    lead?: string;
    children: Snippet<[boolean]>;
  } = $props();

  const isPaged = useFeatureFlag().isEnabled(FeatureFlag.YirPaging);

  let isInView = $state(false);
  let isHeaderInView = $state(false);
</script>

<section
  {id}
  data-scroll-anchor
  class="trakt-yir-scene"
  class:is-in={isInView}
  use:fitScene={$isPaged}
  use:whenInViewport={{
    callback: () => (isInView = true),
    rootMargin: "0px 0px 50% 0px",
  }}
>
  <div class="yir-scene-inner">
    <header
      class="yir-scene-header"
      class:is-in={isHeaderInView}
      use:whenRevealed={() => (isHeaderInView = true)}
    >
      <span class="yir-scene-kicker" data-reveal>
        {m.yir_2026_scene_kicker({
          number: String(index).padStart(2, "0"),
          title: kicker,
        })}
      </span>
      <h2 class="yir-scene-title" data-reveal style:--d="calc(var(--yir-beat) * 0.4)">
        <span class="yir-scene-title-wipe"><span class="yir-scene-title-text">{title}</span></span>
      </h2>
      {#if lead}
        <p class="yir-scene-lead" data-reveal style:--d="var(--yir-beat)">{lead}</p>
      {/if}
    </header>

    {@render children(isInView)}
  </div>
</section>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-yir-scene {
    width: 100%;
    padding-block: clamp(var(--ni-72), 11vw, var(--ni-160));
    border-top: var(--ni-1) solid var(--color-yir-separator);
    background: var(--color-yir-background);
    color: var(--color-yir-text-primary);
    content-visibility: auto;
    contain-intrinsic-size: auto 100dvh;

    @include for-mouse {
      :global(:where([data-yir-paged])) & {
        display: flex;
        flex-direction: column;
        --font-size-tag: min(
          calc(var(--ni-12) / var(--yir-fit, 1)),
          var(--ni-16)
        );
        box-sizing: border-box;
        min-height: 100dvh;
        contain-intrinsic-size: auto 50dvh;
        padding-block: calc(
            var(--review-header-height, var(--ni-72)) +
              clamp(var(--ni-32), 6vh, var(--ni-64))
          )
          var(--ni-24);
      }
    }
  }

  .yir-scene-inner {
    display: flex;
    flex-direction: column;
    gap: clamp(var(--ni-32), 5vw, var(--ni-64));
    container-type: inline-size;
    box-sizing: border-box;
    max-width: var(--ni-1280);
    margin-inline: auto;
    --yir-scene-gutter-base: var(--ni-24);
    --yir-scene-lead-base: var(--yir-scene-gutter-base);
    --yir-scene-gutter: calc(
      var(--yir-scene-gutter-base) / var(--yir-fit-width, 1)
    );
    padding-inline: var(--yir-scene-gutter);
    padding-inline-start: calc(
      var(--yir-scene-lead-base) / var(--yir-fit-width, 1)
    );

    @include for-tablet-lg {
      --yir-scene-gutter-base: var(--ni-48);
      --yir-scene-lead-base: calc(
        var(--layout-sidebar-distance) + var(--ni-24)
      );
    }

    @include for-desktop {
      --yir-scene-gutter-base: var(--ni-72);
      --yir-scene-lead-base: calc(
        var(--layout-sidebar-distance) + var(--ni-32)
      );
    }

    @include for-mouse {
      :global(:where([data-yir-paged])) & {
        zoom: var(--yir-fit, 1);
        width: 100%;
        max-width: calc(var(--ni-1280) / var(--yir-fit-width, 1));
        gap: clamp(var(--ni-24), min(5vw, 4.5vh), var(--ni-64));
      }
    }
  }

  .yir-scene-header {
    display: flex;
    flex-direction: column;
    gap: var(--ni-12);
  }

  .yir-scene-kicker {
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--color-yir-text-accent);

    @include for-mouse {
      :global(:where([data-yir-paged])) & {
        font-size: min(
          calc(var(--ni-10) * 1.3 / var(--yir-fit, 1)),
          var(--ni-18)
        );
      }
    }
  }

  .yir-scene-title {
    margin: 0;
    font-family: var(--yir-font-display);
    font-size: clamp(var(--ni-32), 8cqi, var(--ni-96));
    line-height: 0.95;
    max-width: 16ch;
    overflow-wrap: break-word;
    text-wrap: balance;

    @include for-mouse {
      :global(:where([data-yir-paged])) & {
        font-size: clamp(var(--ni-32), min(8cqi, 9vh), var(--ni-96));
      }
    }
  }

  .yir-scene-lead {
    margin: 0;
    max-width: 48ch;
    font-size: var(--font-size-title);
    color: var(--color-yir-text-secondary);
  }

  .trakt-yir-scene :global([data-reveal]) {
    opacity: 0;
    transform: translateY(var(--ni-32));
    transition:
      opacity var(--yir-t-reveal) ease,
      transform var(--yir-t-reveal) var(--yir-ease);
    transition-delay: var(--d, 0ms);
  }

  .trakt-yir-scene.is-in :global([data-reveal]) {
    opacity: 1;
    transform: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .trakt-yir-scene :global([data-reveal]) {
      opacity: 1;
      transform: none;
      transition: none;
    }
  }

  .trakt-yir-scene {
    position: relative;
    border-top: 0;
    overflow: clip;
  }

  .trakt-yir-scene::before {
    content: "";
    position: absolute;
    top: 0;
    inset-inline: 0;
    height: var(--ni-1);
    background: linear-gradient(
      90deg,
      transparent,
      var(--color-yir-accent) 20%,
      var(--color-yir-separator) 60%,
      transparent
    );
    transform: scaleX(0);
    transition: transform calc(var(--yir-beat) * 16) var(--yir-ease);
  }

  .trakt-yir-scene::after {
    content: "";
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: radial-gradient(
      50% 40% at 12% 0%,
      color-mix(in srgb, var(--color-yir-accent) 10%, transparent),
      transparent 70%
    );
    opacity: 0;
    transition: opacity calc(var(--yir-beat) * 20) ease;
  }

  .trakt-yir-scene.is-in::before {
    transform: scaleX(1);
  }

  .trakt-yir-scene.is-in::after {
    opacity: 1;
  }

  .yir-scene-inner {
    position: relative;
    z-index: var(--layer-base);
  }

  @media (prefers-reduced-motion: no-preference) {
    .yir-scene-header:not(.is-in) [data-reveal] {
      opacity: 0;
      transform: translateY(var(--ni-32));
    }

    .yir-scene-header.is-in [data-reveal] {
      opacity: 1;
      transform: none;
    }
  }

  .yir-scene-title {
    transition-duration: calc(var(--yir-beat) * 4.5), calc(var(--yir-beat) * 5.5);
  }

  .yir-scene-header:not(.is-in) .yir-scene-title {
    transform: translateY(var(--ni-16));
  }

  .yir-scene-title-wipe,
  .yir-scene-title-text {
    display: block;
    font: inherit;
  }

  .yir-scene-title-wipe {
    overflow: hidden;
    margin: -0.3em -0.1em -0.5em;
  }

  .yir-scene-title-text {
    padding: 0.3em 0.1em 0.5em;
  }

  .yir-scene-title-wipe,
  .yir-scene-title-text {
    transition: translate calc(var(--yir-beat) * 5.5) cubic-bezier(0.25, 1, 0.5, 1) var(--d, 0ms);
  }

  .yir-scene-header:not(.is-in) .yir-scene-title-wipe {
    translate: 0 100%;
  }

  .yir-scene-header:not(.is-in) .yir-scene-title-text {
    translate: 0 -100%;
  }

  @media (prefers-reduced-motion: reduce) {
    .trakt-yir-scene::before,
    .trakt-yir-scene::after,
    .trakt-yir-scene :global([data-reveal]),
    .yir-scene-title-wipe,
    .yir-scene-title-text {
      transition: none;
    }

    .yir-scene-header:not(.is-in) .yir-scene-title-wipe,
    .yir-scene-header:not(.is-in) .yir-scene-title-text {
      translate: none;
    }

    .trakt-yir-scene::before {
      transform: none;
    }

    .trakt-yir-scene::after {
      opacity: 1;
    }
  }

  .trakt-yir-scene :global(.trakt-link) {
    text-decoration: none;
  }

  .trakt-yir-scene :global([data-hover-line]) {
    background: linear-gradient(
        var(--color-yir-accent),
        var(--color-yir-accent)
      )
      0 100% / 0 max(var(--ni-2), 0.08em) no-repeat;
    transition:
      background-size calc(var(--yir-beat) * 4.5) var(--yir-ease),
      color var(--yir-t-quick) ease;

    :global([dir="rtl"]) & {
      background-position: 100% 100%;
    }
  }

  @include for-mouse {
    .trakt-yir-scene :global(.trakt-link:hover [data-hover-line]),
    .trakt-yir-scene :global(.trakt-link:hover[data-hover-line]),
    .trakt-yir-scene :global(.trakt-link:focus-visible [data-hover-line]) {
      background-size: 100% max(var(--ni-2), 0.08em);
      color: var(--color-yir-text-accent);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .trakt-yir-scene :global([data-hover-line]) {
      transition: none;
    }
  }
</style>
