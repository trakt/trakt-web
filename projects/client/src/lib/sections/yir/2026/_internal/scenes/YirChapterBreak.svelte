<script lang="ts">
  import * as m from "$lib/features/i18n/messages";
  import { whenInViewport } from "$lib/utils/actions/whenInViewport";

  const { id, year }: { id: string; year: number } = $props();

  let isInView = $state(false);
</script>

<section
  {id}
  class="trakt-yir-chapter"
  class:is-in={isInView}
  use:whenInViewport={() => (isInView = true)}
>
  <div class="yir-chapter-inner">
    <h2 class="yir-chapter-title">{m.yir_2026_scene_meanwhile_title()}</h2>
    <p class="yir-chapter-lead">
      {m.yir_2026_scene_meanwhile_lead({ year: String(year) })}
    </p>
  </div>
</section>

<style lang="scss">
  .trakt-yir-chapter {
    display: grid;
    place-items: center;
    box-sizing: border-box;
    // Exactly one page under the review's header.
    min-block-size: calc(100svh - var(--yir-paging-bar, 0px));
    padding-block: clamp(var(--ni-48), 8svh, var(--ni-120));
    background: var(--color-yir-accent);
    color: var(--color-yir-background);
    overflow: clip;
  }

  .yir-chapter-inner {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--ni-24);
    box-sizing: border-box;
    inline-size: 100%;
    max-inline-size: var(--ni-1280);
    padding-inline: var(--ni-24);
    container-type: inline-size;
    text-align: center;
  }

  .yir-chapter-title {
    margin: 0;
    font-family: var(--yir-font-display);
    font-size: clamp(var(--ni-48), 13cqi, var(--ni-160));
    line-height: 0.9;
    text-wrap: balance;
    clip-path: inset(-20% -5% -20% -5%);
    transition:
      clip-path calc(var(--yir-beat) * 5.5) cubic-bezier(0.25, 1, 0.5, 1),
      transform calc(var(--yir-beat) * 5.5) var(--yir-ease);
  }

  .yir-chapter-lead {
    margin: 0;
    max-inline-size: 36ch;
    font-size: var(--font-size-title);
    color: color-mix(
      in srgb,
      var(--color-yir-background) 80%,
      var(--color-yir-accent)
    );
    transition: opacity var(--yir-t-reveal) ease calc(var(--yir-beat) * 3);
  }

  .trakt-yir-chapter:not(.is-in) {
    .yir-chapter-title {
      clip-path: inset(100% -5% -20% -5%);
      transform: translateY(var(--ni-16));
    }

    .yir-chapter-lead {
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .yir-chapter-title,
    .yir-chapter-lead {
      transition: none;
    }

    .trakt-yir-chapter:not(.is-in) {
      .yir-chapter-title {
        clip-path: none;
        transform: none;
      }

      .yir-chapter-lead {
        opacity: 1;
      }
    }
  }
</style>
