<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia.ts";
  import { useActiveLink } from "$lib/stores/useActiveLink.ts";
  import type { MobileNavbarTabProps } from "./MobileNavbarTabProps.ts";
  import { navbarIndicator } from "./navbarIndicator.ts";

  const {
    href,
    title,
    activeMatch = "exact",
    indicatorGroup = "tabs",
    children,
  }: MobileNavbarTabProps = $props();

  const { isActive } = $derived(
    useActiveLink(href, { nested: activeMatch === "nested" }),
  );
  const { enter, leave } = navbarIndicator;
  const prefersReducedMotion = useMedia(WellKnownMediaQuery.reducedMotion);
  const indicatorParams = $derived({
    key: indicatorGroup,
    ...($prefersReducedMotion && { duration: 0 }),
  });
</script>

<div class="trakt-mobile-navbar-tab">
  <Link
    {href}
    {activeMatch}
    underline="none"
    aria-current={$isActive ? "page" : undefined}
  >
    {#if $isActive}
      <span
        class="tab-indicator"
        in:enter={indicatorParams}
        out:leave={indicatorParams}
      ></span>
    {/if}
    <span class="tab-icon">{@render children()}</span>
    <span class="tab-label">{title}</span>
  </Link>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-mobile-navbar-tab {
    --color-link-active: var(--color-mobile-navbar-active);

    display: flex;
    flex: 1 1 0;
    min-width: 0;

    :global(.trakt-link) {
      display: flex;
      flex: 1;
      align-items: center;
      justify-content: center;

      min-width: 0;
      color: var(--color-mobile-navbar-foreground);
      border-radius: var(--mobile-navbar-pill-height);

      &:focus-visible {
        outline: var(--border-thickness-xs) solid var(--color-link-active);
        outline-offset: calc(-1 * var(--border-thickness-xs));
      }
    }

    &:active .tab-icon {
      transform: scale(0.9);
    }
  }

  .tab-indicator {
    position: absolute;
    inset: 0;

    border-radius: var(--mobile-navbar-pill-height);
    background: var(--color-mobile-navbar-indicator);
  }

  .tab-icon {
    position: relative;
    z-index: var(--layer-base);

    display: grid;
    place-items: center;

    width: var(--ni-24);
    height: var(--ni-24);

    transition: transform var(--transition-increment) ease-out;
  }

  .tab-label {
    @include visually-hidden;
  }
</style>
