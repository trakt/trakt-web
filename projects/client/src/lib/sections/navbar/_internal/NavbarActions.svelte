<script lang="ts">
  import CircularLogo from "$lib/components/icons/CircularLogo.svelte";
  import EditModeBar from "$lib/features/edit-mode/EditModeBar.svelte";
  import { useEditMode } from "$lib/features/edit-mode/useEditMode";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import { trackElementBottom } from "$lib/utils/actions/trackElementBottom";
  import { trackWindowScroll } from "$lib/utils/actions/trackWindowScroll";
  import Toast from "../../toast/Toast.svelte";
  import FilterButton from "../components/filter/FilterButton.svelte";
  import GetVIPLink from "../components/GetVIPLink.svelte";
  import JoinTraktButton from "../components/JoinTraktButton.svelte";
  import { useNavbarState } from "../useNavbarState";
  import NavbarContentToggle from "./NavbarContentToggle.svelte";
  import NavbarEntryStack from "./NavbarEntryStack.svelte";
  import NavbarHeader from "./NavbarHeader.svelte";

  const { state: navbarState } = useNavbarState();

  const { isEditMode } = useEditMode();
</script>

<div
  class="trakt-navbar-actions"
  class:is-hidden={$navbarState.mode === "minimal" && !$isEditMode}
  class:has-actions={Boolean($navbarState.actions) ||
    Boolean($navbarState.contentToggle)}
  class:is-contained={$navbarState.contentWidth != null}
  style:--navbar-content-width={$navbarState.contentWidth}
  use:trackElementBottom={"--navbar-actions-bottom"}
  use:trackWindowScroll={"trakt-navbar-actions-scroll"}
>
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
      {#if $navbarState.contentToggle}
        <NavbarContentToggle surface={$navbarState.contentToggle} />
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
    --navbar-content-margin: max(
      var(--layout-distance-side),
      calc(
        (
            100% - var(--scrollbar-width, 0px) -
              var(--layout-sidebar-distance) -
              var(--navbar-content-width, 100%)
          ) /
          2
      )
    );
    padding-inline-start: calc(
      var(--navbar-content-margin) + var(--layout-sidebar-distance)
    );
    /* bits-ui's scroll lock drops the page scrollbar, widening the viewport
       this fixed bar is sized against. It publishes the reclaimed width as
       --scrollbar-width; absorb it so the bar's contents stay put. */
    padding-inline-end: calc(
      var(--navbar-content-margin) + var(--scrollbar-width, 0px)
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

  /* The icon, not its tap target, ends on the edge of the page below. */
  .is-contained .trakt-navbar-actions-right {
    margin-inline-end: calc(-1 * var(--ni-12));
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
