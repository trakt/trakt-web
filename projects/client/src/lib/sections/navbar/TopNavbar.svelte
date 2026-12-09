<script lang="ts">
  import PlusIcon from "$lib/components/icons/PlusIcon.svelte";
  import EditModeBar from "$lib/features/edit-mode/EditModeBar.svelte";
  import { useEditMode } from "$lib/features/edit-mode/useEditMode";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import { trackWindowScroll } from "$lib/utils/actions/trackWindowScroll";
  import { useIsWindowScrolled } from "$lib/utils/scroll/useIsWindowScrolled.ts";
  import DiscoverToggles from "$lib/sections/discover/DiscoverToggles.svelte";
  import { DOCK_SCROLL_THRESHOLD } from "./_internal/DOCK_SCROLL_THRESHOLD.ts";
  import NavbarDockedActions from "./_internal/NavbarDockedActions.svelte";
  import NavbarDockedHeader from "./_internal/NavbarDockedHeader.svelte";
  import NavbarEntryStack from "./_internal/NavbarEntryStack.svelte";
  import NavbarHeader from "./_internal/NavbarHeader.svelte";
  import { toDockedHeaderPlan } from "./_internal/toDockedHeaderPlan.ts";
  import FilterButton from "./components/filter/FilterButton.svelte";
  import GetVIPLink from "./components/GetVIPLink.svelte";
  import JoinTraktButton from "./components/JoinTraktButton.svelte";
  import { useNavbarState } from "./useNavbarState";

  const { state: navbarState } = useNavbarState();

  const { isEditMode } = useEditMode();

  const isScrolled = useIsWindowScrolled(DOCK_SCROLL_THRESHOLD);
  const hasPageHeader = $derived($navbarState.pageHeader);
  const dockedPlan = $derived(
    toDockedHeaderPlan({ variant: $navbarState.pageHeader, isScrolled: $isScrolled }),
  );
</script>

{#if $navbarState.mode !== "hidden" || $isEditMode}
  <header>
    <nav
      class="trakt-navbar"
      class:is-hidden={$navbarState.mode === "minimal" && !$isEditMode}
      class:is-edit-mode={$isEditMode}
      class:is-docked={hasPageHeader && $isScrolled}
      use:trackWindowScroll={"trakt-navbar-scroll"}
    >
      <div class="trakt-navbar-left">
        {#if !hasPageHeader}
          <NavbarHeader />
        {:else if dockedPlan.header !== "none"}
          <NavbarDockedHeader
            mode={dockedPlan.header}
            showPills={$navbarState.pageHeader === "row"}
          />
        {/if}
        {#if $isEditMode}
          <EditModeBar />
        {:else}
          {#if $navbarState.contentToggle === "discover" && !hasPageHeader}
            <DiscoverToggles />
          {/if}
          {@render $navbarState.actions?.()}
        {/if}
      </div>

      <div class="trakt-navbar-links">
        <RenderFor audience="public">
          <JoinTraktButton size="small">
            {#snippet icon()}
              <PlusIcon />
            {/snippet}
          </JoinTraktButton>
        </RenderFor>
        <RenderFor audience="authenticated">
          {#if !$isEditMode}
            {@render $navbarState.entryLeadingActions?.()}
            <NavbarEntryStack />
            {#if !hasPageHeader}
              {@render $navbarState.headerActions?.()}
              {#if $navbarState.showFilters}
                <FilterButton
                  isDisabled={!$navbarState.hasFilters}
                  smartListTarget={$navbarState.smartListTarget}
                />
              {/if}
            {:else if dockedPlan.hasActions}
              <NavbarDockedActions />
            {/if}
          {/if}
        </RenderFor>
        <RenderFor audience="free"><GetVIPLink source="navbar" /></RenderFor>
      </div>
    </nav>

    <div
      class="trakt-navbar-spacer"
      class:is-hidden={$navbarState.mode === "minimal" && !$isEditMode}
    ></div>
  </header>
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-navbar-spacer {
    box-sizing: border-box;
    height: var(--navbar-height);

    margin-top: env(safe-area-inset-top);

    &.is-hidden {
      margin: 0;
      height: env(safe-area-inset-top);
    }
  }

  .trakt-navbar {
    --navbar-vertical-padding: var(--ni-12);
    --offscreen-top: calc(
      -1 * (var(--navbar-height) + env(safe-area-inset-top, 0))
    );

    z-index: var(--layer-overlay);
    position: fixed;
    top: 0;
    inset-inline-start: 0;

    box-sizing: border-box;
    display: flex;
    justify-content: space-between;

    width: 100dvw;
    height: var(--navbar-height);

    margin-top: env(safe-area-inset-top);
    padding: var(--navbar-vertical-padding) var(--layout-distance-side);

    align-items: center;
    gap: var(--gap-l);

    border-radius: 0%;
    border-end-start-radius: var(--border-radius-xxl);
    border-end-end-radius: var(--border-radius-xxl);

    transition: calc(2 * var(--transition-increment)) ease-in-out;
    transition-property: width, background-color, box-shadow, top, opacity;

    .trakt-navbar-left {
      min-width: 0;
    }

    .trakt-navbar-links {
      display: flex;
      gap: var(--gap-xs);
      align-items: center;
      justify-content: end;
    }

    &:global(.trakt-navbar-scroll) {
      background-color: var(--color-background-navbar);
      box-shadow: var(--shadow-navbar);
    }

    &.is-docked {
      background-color: color-mix(
        in srgb,
        var(--color-background) 85%,
        transparent
      );
      border-block-end: var(--border-thickness-xxs) solid var(--color-border);
      backdrop-filter: blur(var(--ni-20));
    }

    &.is-hidden {
      height: 0;
      opacity: 0;
      pointer-events: none;
    }

    &.is-edit-mode {
      justify-content: center;
    }

    @include for-mobile {
      gap: var(--gap-xs);
    }
  }

  .trakt-navbar:not(.is-hidden) {
    margin-top: 0;
    padding-top: calc(
      var(--navbar-vertical-padding) + env(safe-area-inset-top, 0)
    );
    height: calc(var(--navbar-height) + env(safe-area-inset-top, 0));
  }

  .trakt-navbar-spacer:not(.is-hidden) {
    height: calc(var(--navbar-height) + env(safe-area-inset-top, 0));
    margin-top: 0;
  }
</style>
