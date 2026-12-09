<script lang="ts">
  import CircularLogo from "$lib/components/icons/CircularLogo.svelte";
  import EditModeBar from "$lib/features/edit-mode/EditModeBar.svelte";
  import { useEditMode } from "$lib/features/edit-mode/useEditMode";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import MixtapeNavbarDeck from "$lib/sections/mixtape/MixtapeNavbarDeck.svelte";
  import MixtapeNavbarSearch from "$lib/sections/mixtape/MixtapeNavbarSearch.svelte";
  import { trackElementBottom } from "$lib/utils/actions/trackElementBottom";
  import { trackWindowScroll } from "$lib/utils/actions/trackWindowScroll";
  import { nudgeInline } from "$lib/utils/transitions/nudgeInline.ts";
  import Toast from "../../toast/Toast.svelte";
  import FilterButton from "../components/filter/FilterButton.svelte";
  import GetVIPLink from "../components/GetVIPLink.svelte";
  import JoinTraktButton from "../components/JoinTraktButton.svelte";
  import { useNavbarState } from "../useNavbarState";
  import NavbarContentToggle from "./NavbarContentToggle.svelte";
  import NavbarEntryStack from "./NavbarEntryStack.svelte";
  import NavbarHeader from "./NavbarHeader.svelte";
  import { navbarSurfaceTransition } from "./navbarSurfaceTransition.ts";

  const { state } = useNavbarState();

  const { isEditMode } = useEditMode();

  const isMixtape = $derived(
    $state.contentToggle === "mixtape" ||
      $state.contentToggle === "mixtape-results",
  );
</script>

{#snippet mixtapeSearch()}
  <MixtapeNavbarSearch --width-mixtape-navbar-search="var(--ni-228)" />
{/snippet}

<div
  class="trakt-navbar-actions"
  class:is-hidden={$state.mode === "minimal" && !$isEditMode}
  class:has-actions={Boolean($state.actions) || Boolean($state.contentToggle)}
  use:trackElementBottom={"--navbar-actions-bottom"}
  use:trackWindowScroll={"trakt-navbar-actions-scroll"}
>
  <div class="trakt-navbar-actions-left">
    <NavbarHeader />
    {#if !$isEditMode}
      {@render $state.leadingActions?.()}
    {/if}
  </div>

  <div class="trakt-navbar-actions-center">
    {#if $isEditMode}
      <EditModeBar />
    {:else}
      <!--
        One surface for the toggle and the mixtape deck: Mixtape is a mode
        of the toggle, so the switch morphs in place instead of swapping.
        On results the toggle gives its space up (and takes it back coming
        home) through its end margin, never its width, so the picks pill
        glides to the centre and the toggle keeps its own geometry.
      -->
      <div class="navbar-content-surfaces">
        {#if $state.contentToggle}
          <div
            class="navbar-content-surface"
            in:navbarSurfaceTransition|global
            out:navbarSurfaceTransition|global
          >
            {#if $state.contentToggle !== "mixtape-results"}
              <div class="navbar-content-toggle-slot" transition:nudgeInline>
                <NavbarContentToggle
                  surface={$state.contentToggle}
                  leading={mixtapeSearch}
                />
              </div>
            {/if}
            {#if isMixtape}
              <div class="navbar-content-deck-slot" out:nudgeInline>
                <MixtapeNavbarDeck />
              </div>
            {/if}
          </div>
        {/if}
      </div>
      {@render $state.actions?.()}
    {/if}
  </div>

  <div class="trakt-navbar-actions-right">
    <RenderFor audience="authenticated">
      {#if !$isEditMode}
        {@render $state.entryLeadingActions?.()}
        <NavbarEntryStack />
        {@render $state.headerActions?.()}
        {#if $state.showFilters}
          <FilterButton
            isDisabled={!$state.hasFilters}
            smartListTarget={$state.smartListTarget}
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

<div
  class="trakt-navbar-actions-spacer"
  class:is-hidden={$state.mode === "minimal"}
></div>

{#if $state.toastActions || $state.contextualActions}
  <Toast>
    {#if $state.contextualActions}
      {@render $state.contextualActions()}
    {:else}
      {@render $state.toastActions?.()}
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
    transition: var(--transition-increment) ease-in-out;
    transition-property: opacity;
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

    &.is-hidden {
      height: 0;
      opacity: 0;
      padding-block: 0;
      pointer-events: none;
    }
  }

  .trakt-navbar-actions-spacer.is-hidden {
    height: 0;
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

  /*
    The centre surfaces stack in one grid cell so a leaving surface can fade
    out over the arriving one without shifting the bar.
  */
  .navbar-content-surfaces {
    display: grid;
    justify-items: center;
  }

  .navbar-content-surface {
    grid-area: 1 / 1;
    display: flex;
    align-items: center;
    gap: var(--ni-12);
    min-width: 0;
  }

  .navbar-content-toggle-slot,
  .navbar-content-deck-slot {
    display: flex;
    min-width: 0;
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
