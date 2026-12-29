<script lang="ts">
  import { afterNavigate } from "$app/navigation";
  import CodeIcon from "$lib/components/icons/CodeIcon.svelte";
  import DiscoverIcon from "$lib/components/icons/DiscoverIcon.svelte";
  import HomeIcon from "$lib/components/icons/mobile/HomeIcon.svelte";
  import ListIcon from "$lib/components/icons/mobile/ListIcon.svelte";
  import SearchIcon from "$lib/components/icons/SearchIcon.svelte";
  import { devtoolsStore } from "$lib/features/devtools/devtoolsStore.ts";
  import { DEVTOOLS_TITLE } from "$lib/features/devtools/devtoolsTitle.ts";
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import SocialNavIcon from "$lib/features/social-hub/SocialNavIcon.svelte";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import RenderForFeature from "$lib/guards/RenderForFeature.svelte";
  import { useDimensionObserver } from "$lib/stores/css/useDimensionObserver";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import { onMount } from "svelte";
  import { fade } from "svelte/transition";
  import MobileNavbarTab from "./_internal/MobileNavbarTab.svelte";
  import ProfileAvatar from "./_internal/ProfileAvatar.svelte";
  import { useNavbarState } from "./useNavbarState";

  const { state: navbarState } = useNavbarState();
  const isDev = import.meta.env.DEV;

  // FIXME: remove when we have well defined dimensions for navbar contextual content
  const { observedDimension, observeDimension } =
    useDimensionObserver("height");

  let isBrowserTransition = $state(false);
  const pending = { frame: 0 };

  onMount(() => {
    const onpopstate = (event: PopStateEvent) => {
      isBrowserTransition = event.hasUAVisualTransition;
    };

    globalThis.addEventListener("popstate", onpopstate);
    return () => {
      globalThis.removeEventListener("popstate", onpopstate);
      cancelAnimationFrame(pending.frame);
    };
  });

  afterNavigate(() => {
    if (!isBrowserTransition) return;

    cancelAnimationFrame(pending.frame);
    pending.frame = requestAnimationFrame(() => {
      pending.frame = requestAnimationFrame(() => {
        isBrowserTransition = false;
      });
    });
  });

  const hasContextualActions = $derived(
    !!$navbarState.contextualActions || !!$navbarState.toastActions,
  );
</script>

{#if $navbarState.mode !== "hidden"}
  <div
    class="trakt-mobile-navbar"
    class:has-contextual-content={hasContextualActions}
    class:is-browser-transition={isBrowserTransition}
    style="--contextual-height: {$observedDimension}px;"
  >
    {#if $navbarState.toastActions || $navbarState.contextualActions}
      <div
        class="trakt-mobile-navbar-actions"
        use:observeDimension
        in:fade={{ duration: 150, delay: 150 }}
      >
        {#if $navbarState.contextualActions}
          {@render $navbarState.contextualActions()}
        {:else}
          {@render $navbarState.toastActions?.()}
        {/if}
      </div>
    {/if}

    <nav class="trakt-mobile-navbar-dock">
      <div class="trakt-mobile-navbar-tabs">
        <MobileNavbarTab href={UrlBuilder.home()} title={m.page_title_home()}>
          <HomeIcon />
        </MobileNavbarTab>

        <RenderFor audience="authenticated">
          <MobileNavbarTab
            href={UrlBuilder.discover()}
            title={m.page_title_discover()}
          >
            <DiscoverIcon />
          </MobileNavbarTab>

          <MobileNavbarTab
            href={UrlBuilder.lists.user("me")}
            title={m.page_title_lists()}
          >
            <ListIcon />
          </MobileNavbarTab>

          <RenderForFeature flag={FeatureFlag.SocialHub}>
            {#snippet enabled()}
              <MobileNavbarTab
                href={UrlBuilder.social.home()}
                title={m.page_title_social_hub()}
                activeMatch="nested"
              >
                <SocialNavIcon />
              </MobileNavbarTab>
            {/snippet}
          </RenderForFeature>

          <MobileNavbarTab
            href={UrlBuilder.profile.me()}
            title={m.page_title_profile()}
          >
            <ProfileAvatar />
          </MobileNavbarTab>
        </RenderFor>
      </div>

      <RenderFor audience="authenticated">
        <div class="trakt-mobile-navbar-search">
          <MobileNavbarTab
            href={UrlBuilder.search()}
            title={m.page_title_search()}
            indicatorGroup="search"
          >
            <SearchIcon />
          </MobileNavbarTab>
        </div>
      </RenderFor>
    </nav>

    {#if isDev}
      <button
        type="button"
        class="trakt-mobile-navbar-devtools"
        aria-label={DEVTOOLS_TITLE}
        onclick={devtoolsStore.openDrawer}
      >
        <CodeIcon />
      </button>
    {/if}
  </div>

  <div
    class="trakt-mobile-navbar-spacer"
    class:has-contextual-content={hasContextualActions}
    style="--contextual-height: {$observedDimension}px;"
  ></div>
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index.scss" as *;

  @mixin glass {
    pointer-events: auto;
    background-color: var(--color-mobile-navbar-glass);
    box-shadow: var(--shadow-mobile-navbar);
    backdrop-filter: blur(var(--ni-20)) saturate(1.8);

    @media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
      background-color: var(--color-background-navbar-base);
      backdrop-filter: none;
    }
  }

  .trakt-mobile-navbar-spacer,
  .trakt-mobile-navbar {
    contain: layout;

    height: var(--mobile-navbar-height);
    box-sizing: border-box;

    &.has-contextual-content {
      --contextual-spacing: calc(var(--contextual-height) + var(--gap-s));
      height: calc(var(--mobile-navbar-height) + var(--contextual-spacing));
    }
  }

  .trakt-mobile-navbar {
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    align-items: center;
    gap: var(--gap-s);

    position: fixed;
    bottom: 0;
    inset-inline: 0;
    z-index: var(--layer-overlay);

    padding-inline: var(--layout-distance-side);
    padding-bottom: var(--mobile-navbar-inset);

    pointer-events: none;
    transition: height var(--transition-increment) ease-in-out;

    &.is-browser-transition {
      transition: none;
    }

    &::before {
      content: "";
      position: absolute;
      z-index: var(--layer-background);
      inset: var(--ni-neg-24) 0 var(--ni-neg-2);

      background: linear-gradient(
        to top,
        var(--color-mobile-navbar-fade),
        color-mix(in srgb, var(--color-mobile-navbar-fade) 75%, transparent)
          var(--mobile-navbar-inset),
        transparent
      );
    }

    &.has-contextual-content::before {
      background: linear-gradient(
        to top,
        var(--color-mobile-navbar-fade) calc(var(--mobile-navbar-height) + var(--gap-m)),
        transparent
      );
    }
  }

  .trakt-mobile-navbar-dock {
    flex-shrink: 0;

    display: flex;
    justify-content: center;
    gap: var(--gap-xs);

    width: 100%;
    max-width: var(--ni-480);
    height: var(--mobile-navbar-pill-height);
  }

  .trakt-mobile-navbar-tabs,
  .trakt-mobile-navbar-search {
    @include glass;

    display: flex;
    box-sizing: border-box;
    padding: var(--ni-4);
    border-radius: var(--mobile-navbar-pill-height);
  }

  .trakt-mobile-navbar-tabs {
    --profile-avatar-size: min(var(--ni-24), 28px);

    flex: 1;
    min-width: 0;

    :global(.trakt-profile-image.is-classic.is-vip .profile-image) {
      box-shadow: none;
    }

    :global(.profile-image img) {
      display: block;
    }

    &:has(> :global(:only-child)) {
      flex: 0 0 var(--ni-96);
    }
  }

  .trakt-mobile-navbar-search {
    flex: 0 0 var(--mobile-navbar-pill-height);
  }

  .trakt-mobile-navbar-devtools {
    all: unset;
    pointer-events: auto;
    position: absolute;
    bottom: calc(100% + var(--ni-96));
    inset-inline-start: 0;

    display: grid;
    place-items: center;

    width: var(--ni-32);
    height: var(--ni-32);
    border-start-end-radius: var(--border-radius-m);
    border-end-end-radius: var(--border-radius-m);

    color: var(--color-text-primary);
    background-color: var(--color-background-navbar-base);
    cursor: pointer;

    &:focus-visible {
      outline: var(--border-thickness-xs) solid var(--purple-300);
      outline-offset: var(--ni-2);
    }
  }

  .trakt-mobile-navbar-actions {
    @include glass;

    flex-shrink: 0;

    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--gap-s);

    width: 100%;
    max-width: var(--ni-480);
    box-sizing: border-box;

    padding: var(--ni-12);
    border-radius: var(--border-radius-xxl);
  }
</style>
