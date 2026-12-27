<script lang="ts">
  import CloseIcon from "$lib/components/icons/CloseIcon.svelte";
  import type { Snippet } from "svelte";
  import BannerContainer from "./BannerContainer.svelte";

  const {
    icon,
    children,
    cta,
    closeLabel,
    onClose,
    onRender,
  }: ChildrenProps & {
    icon: Snippet;
    cta: Snippet;
    closeLabel: string;
    onClose: () => void;
    onRender: (element: HTMLElement) => { destroy?: () => void } | undefined;
  } = $props();
</script>

<BannerContainer variant="fluid">
  <section class="trakt-banner-card" use:onRender>
    <span class="banner-mark" aria-hidden="true">
      {@render icon()}
    </span>

    <div class="banner-text">
      {@render children()}
    </div>

    <div class="banner-cta">
      {@render cta()}
    </div>

    <button
      type="button"
      class="banner-close"
      aria-label={closeLabel}
      onclick={onClose}
    >
      <CloseIcon />
    </button>
  </section>
</BannerContainer>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-banner-card {
    position: relative;

    display: flex;
    align-items: center;
    gap: var(--ni-14);

    width: 100%;
    min-height: calc(var(--ni-64) + var(--ni-4));
    box-sizing: border-box;

    padding-block: var(--ni-10);
    padding-inline-start: var(--gap-m);
    padding-inline-end: var(--ni-4);

    background: var(--color-card-background);
    border: var(--border-thickness-xxs) solid
      color-mix(in srgb, var(--color-border) 50%, transparent);
    border-radius: var(--border-radius-m);

    @include for-mobile {
      display: grid;
      grid-template-columns: var(--ni-22) 1fr;
      align-items: start;
      column-gap: var(--gap-s);

      padding: var(--gap-s);
    }
  }

  .banner-mark {
    display: inline-flex;
    flex-shrink: 0;

    color: var(--color-accent-purple);

    :global(svg) {
      width: var(--ni-22);
      height: var(--ni-22);
    }
  }

  .banner-text {
    display: flex;
    flex-direction: column;
    gap: var(--ni-4);

    flex: 1 1 auto;
    min-width: 0;

    @include for-mobile {
      gap: var(--gap-xs);
      padding-inline-end: calc(var(--ni-32) + var(--ni-2));
    }
  }

  .banner-cta {
    display: flex;
    flex-shrink: 0;

    @include for-mobile {
      grid-column: 2;
      justify-self: start;
      margin-block-start: var(--ni-2);
    }
  }

  .banner-close {
    all: unset;
    box-sizing: border-box;

    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;

    width: var(--ni-44);
    height: var(--ni-44);

    color: var(--color-text-secondary);
    border-radius: var(--border-radius-pill);
    cursor: pointer;

    transition: color var(--transition-increment) ease;

    :global(svg) {
      width: var(--ni-16);
      height: var(--ni-16);
    }

    &:focus-visible {
      outline: var(--border-thickness-xs) solid var(--color-accent-purple);
      outline-offset: var(--ni-2);
    }

    @include for-mouse {
      &:hover {
        color: var(--color-foreground);
      }
    }

    @include for-mobile {
      position: absolute;
      inset-block-start: 0;
      inset-inline-end: 0;
    }
  }

  @keyframes banner-enter {
    from {
      opacity: 0;
      transform: translateY(calc(var(--ni-8) * -1));
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    .trakt-banner-card {
      animation: banner-enter var(--transition-duration-short) ease-out both;
    }
  }
</style>
