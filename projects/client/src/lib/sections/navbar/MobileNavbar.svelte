<script lang="ts">
  import CodeIcon from "$lib/components/icons/CodeIcon.svelte";
  import DiscoverIcon from "$lib/components/icons/DiscoverIcon.svelte";
  import HomeIcon from "$lib/components/icons/mobile/HomeIcon.svelte";
  import ListIcon from "$lib/components/icons/mobile/ListIcon.svelte";
  import SearchIcon from "$lib/components/icons/SearchIcon.svelte";
  import Link from "$lib/components/link/Link.svelte";
  import { devtoolsStore } from "$lib/features/devtools/devtoolsStore.ts";
  import { DEVTOOLS_TITLE } from "$lib/features/devtools/devtoolsTitle.ts";
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import SocialNavIcon from "$lib/features/social-hub/SocialNavIcon.svelte";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import RenderForFeature from "$lib/guards/RenderForFeature.svelte";
  import { useDimensionObserver } from "$lib/stores/css/useDimensionObserver";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import { fade } from "svelte/transition";
  import ProfileLink from "./components/ProfileLink.svelte";
  import { useNavbarState } from "./useNavbarState";

  const { state: navbarState } = useNavbarState();
  const isDev = import.meta.env.DEV;

  // FIXME: remove when we have well defined dimensions for navbar contextual content
  const { observedDimension, observeDimension } =
    useDimensionObserver("height");

  const hasContextualActions = $derived(
    !!$navbarState.contextualActions || !!$navbarState.toastActions,
  );
</script>

{#if $navbarState.mode !== "hidden"}
  <div
    class="trakt-mobile-navbar"
    class:has-contextual-content={hasContextualActions}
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

    <div class="trakt-mobile-navbar-links">
      <Link href={UrlBuilder.home()} label={m.button_label_home()}>
        <HomeIcon />
      </Link>

      <RenderFor audience="authenticated">
        <Link href={UrlBuilder.discover()} label={m.button_label_discover()}>
          <DiscoverIcon />
        </Link>

        <Link
          href={UrlBuilder.lists.user("me")}
          label={m.button_label_browse_lists()}
        >
          <ListIcon />
        </Link>

        <Link href={UrlBuilder.search()} label={m.button_label_search()}>
          <SearchIcon />
        </Link>

        <RenderForFeature flag={FeatureFlag.SocialHub}>
          {#snippet enabled()}
            <div class="trakt-social-nav">
              <Link
                href={UrlBuilder.social.home()}
                label={m.button_label_social_hub()}
                activeMatch="nested"
              >
                <SocialNavIcon />
              </Link>
            </div>
          {/snippet}
        </RenderForFeature>

        <ProfileLink />
      </RenderFor>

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
  </div>

  <div
    class="trakt-mobile-navbar-spacer"
    class:has-contextual-content={hasContextualActions}
    style="--contextual-height: {$observedDimension}px;"
  ></div>
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index.scss" as *;

  .trakt-mobile-navbar-spacer,
  .trakt-mobile-navbar {
    contain: layout;

    padding: var(--ni-12) 0;
    padding-bottom: calc(var(--ni-12) + env(safe-area-inset-bottom, 0));
    height: var(--mobile-navbar-height);
    box-sizing: border-box;

    &.has-contextual-content {
      --contextual-spacing: calc(var(--contextual-height) + var(--gap-m));
      height: calc(var(--mobile-navbar-height) + var(--contextual-spacing));
    }
  }

  .trakt-mobile-navbar {
    display: flex;
    flex-direction: column;
    justify-content: flex-end;

    position: fixed;
    bottom: 0;
    inset-inline: 0;
    z-index: var(--layer-overlay);

    background-color: var(--color-background-mobile-navbar);
    box-shadow: var(--shadow-navbar);

    border-start-start-radius: var(--border-radius-xxl);
    border-start-end-radius: var(--border-radius-xxl);

    transition: var(--transition-increment) ease-in-out;
    transition-property: height, gap;

    &.has-contextual-content {
      gap: var(--gap-m);
    }

    /*
      A summary's rate row and the links read as one surface: the row on top,
      a hairline between them inset from both edges, the links below. The
      navbar stays docked, so it never changes shape when the row appears.
    */
    &:has(:global(.trakt-summary-rate-row)) {
      --rate-row-nav-height: var(--ni-64);

      gap: 0;
      padding-block: 0 calc(var(--ni-16) + env(safe-area-inset-bottom, 0px));
      height: calc(
        var(--rate-row-nav-height) + env(safe-area-inset-bottom, 0px) +
          var(--contextual-height)
      );

      background-color: color-mix(
        in srgb,
        var(--color-background-navbar-base) 88%,
        transparent
      );
      backdrop-filter: blur(var(--ni-20));

      .trakt-mobile-navbar-actions {
        position: relative;
        padding: 0;
        margin-block-end: var(--ni-16);

        &::after {
          content: "";
          position: absolute;
          inset-inline: var(--ni-16);
          inset-block-end: 0;
          height: var(--ni-1);
          background: color-mix(
            in srgb,
            var(--color-foreground) 7%,
            transparent
          );
        }
      }
    }
  }

  .trakt-mobile-navbar:has(:global(.trakt-summary-rate-row)) + .trakt-mobile-navbar-spacer {
    height: calc(
      var(--ni-64) + env(safe-area-inset-bottom, 0px) + var(--contextual-height)
    );
    padding-block: 0;
  }

  .trakt-mobile-navbar-links {
    flex-shrink: 0;

    display: flex;
    justify-content: space-around;
    align-items: center;
    gap: var(--gap-s);

    height: var(--ni-32);

    &:has(:global(.trakt-social-nav)) :global(.trakt-link) {
      width: var(--ni-48);
    }

    :global(.trakt-link) {
      width: var(--ni-60);
      transition: color var(--transition-increment) ease-in-out;

      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
    }
  }

  .trakt-mobile-navbar-devtools {
    all: unset;
    width: var(--ni-60);

    display: flex;
    align-items: center;
    justify-content: center;

    color: var(--color-text-primary);
    cursor: pointer;

    &:focus-visible {
      outline: var(--border-thickness-xs) solid var(--purple-300);
      outline-offset: var(--ni-2);
      border-radius: var(--border-radius-s);
    }
  }

  .trakt-mobile-navbar-actions {
    display: flex;
    flex-direction: column;
    align-items: center;

    padding: var(--ni-4) var(--ni-20);
    box-sizing: border-box;

    gap: var(--gap-s);
  }
</style>
