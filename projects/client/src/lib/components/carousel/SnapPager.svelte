<script lang="ts" generics="T">
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import type { SnapPagerProps } from "./SnapPagerProps.ts";

  const PAGE_VISIBLE_RATIO = 0.6;

  const { items, item, pageLabel }: SnapPagerProps<T> = $props();

  const isReducedMotion = useMedia(WellKnownMediaQuery.reducedMotion);

  let activePage = $state(0);
  let viewport = $state<HTMLElement>();

  // One observer for every page, rooted on the viewport: the page that is
  // mostly in view is the active one. No scroll listener needed.
  function observePages(node: HTMLElement) {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find(
          (entry) => entry.intersectionRatio >= PAGE_VISIBLE_RATIO,
        );
        if (!(visible?.target instanceof HTMLElement)) return;

        activePage = Number(visible.target.dataset.page ?? 0);
      },
      { root: node, threshold: [PAGE_VISIBLE_RATIO] },
    );

    node
      .querySelectorAll(":scope > .snap-pager-page")
      .forEach((page) => observer.observe(page));

    return { destroy: () => observer.disconnect() };
  }

  // scrollIntoView keeps this direction-agnostic: RTL scrollLeft runs
  // negative, so an offset maths version would page the wrong way.
  function goTo(page: number) {
    viewport
      ?.querySelector(`:scope > [data-page="${page}"]`)
      ?.scrollIntoView({
        behavior: $isReducedMotion ? "auto" : "smooth",
        block: "nearest",
        inline: "start",
      });
  }
</script>

<div class="trakt-snap-pager">
  <div class="snap-pager-viewport" bind:this={viewport} use:observePages>
    {#each items as entry, index (index)}
      <div class="snap-pager-page" data-page={index}>
        {@render item(entry, index)}
      </div>
    {/each}
  </div>

  {#if items.length > 1}
    <div class="snap-pager-dots">
      {#each items as _, index (index)}
        <button
          class="snap-pager-dot"
          class:is-active={index === activePage}
          type="button"
          aria-label={pageLabel(index + 1)}
          aria-current={index === activePage}
          onclick={() => goTo(index)}
        ></button>
      {/each}
    </div>
  {/if}
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-snap-pager {
    display: flex;
    flex-direction: column;
    gap: var(--snap-pager-gap, var(--ni-8));

    min-inline-size: 0;
  }

  .snap-pager-viewport {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: 100%;

    overflow-x: auto;
    scroll-snap-type: x mandatory;
    overscroll-behavior-x: contain;
    scrollbar-width: none;

    &::-webkit-scrollbar {
      display: none;
    }
  }

  .snap-pager-page {
    scroll-snap-align: center;
    min-inline-size: 0;
  }

  .snap-pager-dots {
    display: flex;
    justify-content: center;
  }

  .snap-pager-dot {
    all: unset;

    --dot-width: var(--ni-6);

    display: flex;
    align-items: center;
    justify-content: center;

    min-inline-size: var(--ni-24);
    block-size: var(--ni-24);
    padding-inline: var(--ni-3);
    box-sizing: border-box;

    cursor: pointer;

    &::before {
      content: "";

      inline-size: var(--dot-width);
      block-size: var(--ni-6);
      border-radius: var(--border-radius-xl);

      background: color-mix(in srgb, var(--color-foreground) 22%, transparent);
      transition:
        inline-size 250ms cubic-bezier(0.2, 0.8, 0.2, 1),
        background-color 250ms ease;
    }

    &.is-active {
      --dot-width: var(--ni-18);

      &::before {
        background: var(--snap-pager-accent, var(--purple-400));
      }
    }

    &:focus-visible {
      outline: var(--border-thickness-xs) solid var(--color-foreground);
      outline-offset: calc(-1 * var(--ni-2));
      border-radius: var(--border-radius-s);
    }

    @include for-touch {
      block-size: var(--ni-44);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .snap-pager-dot::before {
      transition: none;
    }
  }
</style>
