<script lang="ts">
  import CircularLogo from "$lib/components/icons/CircularLogo.svelte";
  import EditModeBar from "$lib/features/edit-mode/EditModeBar.svelte";
  import { useEditMode } from "$lib/features/edit-mode/useEditMode";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import { trackElementBottom } from "$lib/utils/actions/trackElementBottom";
  import { trackWindowScroll } from "$lib/utils/actions/trackWindowScroll";
  import { holdForExit } from "$lib/utils/transitions/holdForExit.ts";
  import Toast from "../../toast/Toast.svelte";
  import FilterButton from "../components/filter/FilterButton.svelte";
  import GetVIPLink from "../components/GetVIPLink.svelte";
  import JoinTraktButton from "../components/JoinTraktButton.svelte";
  import { useNavbarState } from "../useNavbarState";
  import NavbarContentToggle from "./NavbarContentToggle.svelte";
  import NavbarEntryStack from "./NavbarEntryStack.svelte";
  import NavbarHeader from "./NavbarHeader.svelte";
  import { navbarSurfaceTransition } from "./navbarSurfaceTransition.ts";
  import { useNavbarForecast } from "./useNavbarForecast.svelte.ts";

  const { state: navbarState } = useNavbarState();

  const { isEditMode } = useEditMode();

  const navbarForecast = useNavbarForecast(() => ({
    isMinimal: $navbarState.mode === "minimal",
    hasToggle: Boolean($navbarState.contentToggle),
  }));

  /*
    Hidden as soon as the next page is known to want it hidden, not once that
    page has painted, so the row is already on its way out while it loads.
  */
  const isRowHidden = $derived(
    !$isEditMode &&
      ($navbarState.mode === "minimal" || Boolean(navbarForecast.forecast?.isMinimal)),
  );
  const hasToggle = $derived(
    Boolean($navbarState.contentToggle) &&
      navbarForecast.forecast?.hasToggle !== false,
  );
</script>

<div
  class="trakt-navbar-actions"
  class:is-hidden={isRowHidden}
  class:has-actions={Boolean($navbarState.actions) || Boolean($navbarState.contentToggle)}
  use:trackElementBottom={"--navbar-actions-bottom"}
  use:trackWindowScroll={"trakt-navbar-actions-scroll"}
>
  <!--
    Held, frozen, until the row has finished sliding away: the page that hid
    the row cleared its toggle and actions in the same breath, and without the
    hold the row travelled empty. `display: contents` keeps the three columns
    direct flex items of the row.
  -->
  {#if !isRowHidden}
    <div class="trakt-navbar-actions-held" out:holdForExit>
    <div class="trakt-navbar-actions-left">
      <NavbarHeader />
      {#if !$isEditMode}
        {@render $navbarState.leadingActions?.()}
      {/if}
    </div>

    <div class="trakt-navbar-actions-center">
      {#if $isEditMode}
        <EditModeBar />
      {:else}
        {#if $navbarState.contentToggle && hasToggle}
          <div
            class="navbar-content-surface"
            in:navbarSurfaceTransition
            out:navbarSurfaceTransition={{ isLeaving: true }}
          >
            <NavbarContentToggle surface={$navbarState.contentToggle} />
          </div>
        {/if}
        {@render $navbarState.actions?.()}
      {/if}
    </div>

    <div class="trakt-navbar-actions-right">
      <RenderFor audience="authenticated">
        {#if !$isEditMode}
          {@render $navbarState.entryLeadingActions?.()}
          <NavbarEntryStack />
          {@render $navbarState.headerActions?.()}
          {#if $navbarState.showFilters}
            <FilterButton
              isDisabled={!$navbarState.hasFilters}
              smartListTarget={$navbarState.smartListTarget}
            />
          {/if}
        {/if}
      </RenderFor>
      <RenderFor audience="free"><GetVIPLink source="navbar-mobile" /></RenderFor>
      <RenderFor audience="public">
        <JoinTraktButton size="small">
          {#snippet icon()}
            <CircularLogo />
          {/snippet}
        </JoinTraktButton>
      </RenderFor>
    </div>
    </div>
  {/if}
</div>

<div
  class="trakt-navbar-actions-spacer"
  class:is-hidden={$navbarState.mode === "minimal"}
></div>

{#if $navbarState.toastActions || $navbarState.contextualActions}
  <Toast>
    {#if $navbarState.contextualActions}
      {@render $navbarState.contextualActions()}
    {:else}
      {@render $navbarState.toastActions?.()}
    {/if}
  </Toast>
{/if}

<style>
  .trakt-navbar-actions,
  .trakt-navbar-actions-spacer {
    --navbar-actions-height: calc(
      var(--side-navbar-actions-height) + var(--gap-m) + var(--gap-m) +
        env(safe-area-inset-top, 0)
    );

    height: var(--navbar-actions-height);
    box-sizing: border-box;
  }

  .trakt-navbar-actions {
    /*
      The row lifts off the top edge rather than blinking out, on two curves:
      leaving accelerates, because it is getting out of the way, and arriving
      decelerates into place. Both come off --transition-increment, which the
      transitions sheet zeroes under prefers-reduced-motion.
    */
    --navbar-actions-arrive: calc(var(--transition-increment) * 1.6);
    --navbar-actions-leave: calc(var(--transition-increment) * 1.2);

    transition-property: opacity, transform;
    transition-duration: var(--navbar-actions-arrive);
    transition-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
    position: fixed;
    top: 0;
    inset-inline: 0;
    z-index: var(--layer-overlay);
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: var(--gap-m);
    padding: var(--gap-m);
    margin-top: env(safe-area-inset-top);
    padding-inline-start: calc(
      var(--layout-distance-side) + var(--layout-sidebar-distance)
    );
    /* bits-ui's scroll lock drops the page scrollbar, widening the viewport
       this fixed bar is sized against. It publishes the reclaimed width as
       --scrollbar-width; absorb it so the bar's contents stay put. */
    padding-inline-end: calc(
      var(--layout-distance-side) + var(--scrollbar-width, 0px)
    );

    &::before {
      content: "";
      position: absolute;
      inset: 0;
      z-index: 0;
      opacity: 0;
      pointer-events: none;
      transition: opacity var(--transition-increment) ease-in-out;
    }

    &::before {
      --nav-safe: env(safe-area-inset-top, 0px);
      --nav-fade: calc(100% - var(--nav-safe));

      top: calc(-1 * var(--nav-safe));
      backdrop-filter: blur(var(--ni-10));
      background: color-mix(
        in srgb,
        var(--color-background-navbar) 75%,
        transparent
      );
      mask-image: linear-gradient(
        to bottom,
        black 0,
        black var(--nav-safe),
        color-mix(in srgb, black 99%, transparent)
          calc(var(--nav-safe) + 0.1 * var(--nav-fade)),
        color-mix(in srgb, black 95%, transparent)
          calc(var(--nav-safe) + 0.2 * var(--nav-fade)),
        color-mix(in srgb, black 89%, transparent)
          calc(var(--nav-safe) + 0.3 * var(--nav-fade)),
        color-mix(in srgb, black 81%, transparent)
          calc(var(--nav-safe) + 0.4 * var(--nav-fade)),
        color-mix(in srgb, black 71%, transparent)
          calc(var(--nav-safe) + 0.5 * var(--nav-fade)),
        color-mix(in srgb, black 59%, transparent)
          calc(var(--nav-safe) + 0.6 * var(--nav-fade)),
        color-mix(in srgb, black 45%, transparent)
          calc(var(--nav-safe) + 0.7 * var(--nav-fade)),
        color-mix(in srgb, black 31%, transparent)
          calc(var(--nav-safe) + 0.8 * var(--nav-fade)),
        color-mix(in srgb, black 16%, transparent)
          calc(var(--nav-safe) + 0.9 * var(--nav-fade)),
        transparent 100%
      );
    }

    &:global(.trakt-navbar-actions-scroll)::before {
      opacity: 1;
    }

    /*
      No height collapse: a box with no height has nothing to translate, and
      the row is fixed, so its height costs the page nothing. The spacer is
      what content is offset by.
    */
    &.is-hidden {
      transform: translateY(calc(-100% - env(safe-area-inset-top, 0px)));
      opacity: 0;
      pointer-events: none;
      transition-duration: var(--navbar-actions-leave);
      transition-timing-function: cubic-bezier(0.55, 0, 1, 0.45);
    }
  }

  .trakt-navbar-actions-spacer.is-hidden {
    height: 0;
  }

  .trakt-navbar-actions-held {
    display: contents;
  }

  .navbar-content-surface {
    display: flex;
    align-items: center;
    min-width: 0;
  }

  .trakt-navbar-actions-left {
    display: flex;
    align-items: center;
    gap: var(--gap-s);
    min-width: 0;
  }

  .trakt-navbar-actions-left,
  .trakt-navbar-actions-center,
  .trakt-navbar-actions-right {
    position: relative;
    z-index: 1;
  }

  .trakt-navbar-actions-right {
    display: flex;
    align-items: center;
    gap: var(--gap-s);
  }

  .trakt-navbar-actions.has-actions {
    .trakt-navbar-actions-left {
      flex: 1;
    }

    .trakt-navbar-actions-right {
      flex: 1;
      justify-content: flex-end;
    }
  }
</style>
