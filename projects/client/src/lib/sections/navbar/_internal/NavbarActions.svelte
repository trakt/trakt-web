<script lang="ts">
  import CircularLogo from "$lib/components/icons/CircularLogo.svelte";
  import EditModeBar from "$lib/features/edit-mode/EditModeBar.svelte";
  import { useEditMode } from "$lib/features/edit-mode/useEditMode";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag.ts";
  import { useFeatureFlag } from "$lib/features/feature-flag/useFeatureFlag.ts";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import { map, switchMap } from "rxjs";
  import { trackElementBottom } from "$lib/utils/actions/trackElementBottom";
  import { trackWindowScroll } from "$lib/utils/actions/trackWindowScroll";
  import { useIsWindowScrolled } from "$lib/utils/scroll/useIsWindowScrolled.ts";
  import Toast from "../../toast/Toast.svelte";
  import FilterButton from "../components/filter/FilterButton.svelte";
  import GetVIPLink from "../components/GetVIPLink.svelte";
  import JoinTraktButton from "../components/JoinTraktButton.svelte";
  import { useNavbarState } from "../useNavbarState";
  import { DOCK_SCROLL_THRESHOLD } from "./DOCK_SCROLL_THRESHOLD.ts";
  import NavbarContentToggle from "./NavbarContentToggle.svelte";
  import NavbarDockedActions from "./NavbarDockedActions.svelte";
  import NavbarDockedHeader from "./NavbarDockedHeader.svelte";
  import NavbarEntryStack from "./NavbarEntryStack.svelte";
  import NavbarHeader from "./NavbarHeader.svelte";
  import { holdWhileUnset } from "./holdWhileUnset.ts";
  import { toDockedHeaderPlan } from "./toDockedHeaderPlan.ts";
  import { toFlipTranslateX } from "./toFlipTranslateX.ts";

  const { state: navbarState } = useNavbarState();

  const { isEditMode } = useEditMode();

  const isScrolled = useIsWindowScrolled(DOCK_SCROLL_THRESHOLD);
  const hasPageHeader = $derived($navbarState.pageHeader);
  const dockedPlan = $derived(
    toDockedHeaderPlan({ variant: $navbarState.pageHeader, isScrolled: $isScrolled }),
  );

  const { isEnabled } = useFeatureFlag();
  const isReducedMotion = useMedia(WellKnownMediaQuery.reducedMotion);

  const TOGGLE_HOLD_MS = 60;
  const FLIP_MS = 420;

  const toggleSlice = navbarState.pipe(
    map(({ contentToggle, pageHeader, contentCounts }) => ({
      contentToggle,
      pageHeader,
      contentCounts,
    })),
  );

  const togglePlacement = isEnabled(FeatureFlag.SeeAll3).pipe(
    switchMap((isSeeAll3) =>
      holdWhileUnset({
        source: toggleSlice,
        isUnset: ({ contentToggle }) => !contentToggle,
        holdMs: isSeeAll3 ? TOGGLE_HOLD_MS : 0,
      }),
    ),
  );

  const isBarMode = $derived($togglePlacement?.pageHeader === "bar");
  const heldToggle = $derived($togglePlacement?.contentToggle);
  const hasToggle = $derived(
    Boolean(heldToggle) && $togglePlacement?.pageHeader !== "row",
  );

  let surfaces: HTMLElement | undefined;
  let rectBefore: DOMRect | null = null;

  const flipKey = $derived(
    `${isBarMode}|${hasToggle}|${$navbarState.header?.title ?? ""}`,
  );

  $effect.pre(() => {
    void flipKey;
    rectBefore = surfaces?.getBoundingClientRect() ?? null;
  });

  $effect(() => {
    void flipKey;
    if (!surfaces) return;

    surfaces.getAnimations().forEach((animation) => animation.cancel());

    const delta = toFlipTranslateX({
      before: rectBefore,
      after: surfaces.getBoundingClientRect(),
    });
    rectBefore = null;

    if (delta === 0 || $isReducedMotion) return;

    surfaces.animate(
      [{ transform: `translateX(${delta}px)` }, { transform: "none" }],
      { duration: FLIP_MS, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  });
</script>

<div
  class="trakt-navbar-actions"
  class:is-hidden={$navbarState.mode === "minimal" && !$isEditMode}
  class:is-docked={hasPageHeader && $isScrolled}
  class:is-page-bar={isBarMode}
  class:has-actions={Boolean($navbarState.actions) || Boolean($navbarState.contentToggle)}
  use:trackElementBottom={"--navbar-actions-bottom"}
  use:trackWindowScroll={"trakt-navbar-actions-scroll"}
>
  <div class="trakt-navbar-actions-left">
    {#if !hasPageHeader}
      <NavbarHeader />
    {:else if dockedPlan.header !== "none"}
      <NavbarDockedHeader
        mode={dockedPlan.header}
        showPills={$navbarState.pageHeader === "row"}
      />
    {/if}
    {#if !$isEditMode}
      {@render $navbarState.leadingActions?.()}
    {/if}
  </div>

  <div class="trakt-navbar-actions-center">
    {#if $isEditMode}
      <EditModeBar />
    {:else}
      <div class="navbar-content-surfaces" bind:this={surfaces}>
        {#if heldToggle && hasToggle}
          <NavbarContentToggle
            surface={heldToggle}
            counts={isBarMode ? $togglePlacement?.contentCounts : undefined}
          />
        {/if}
      </div>
      {@render $navbarState.actions?.()}
    {/if}
  </div>

  <div class="trakt-navbar-actions-right">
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

    &.is-docked::before {
      mask-image: none;
      border-block-end: var(--border-thickness-xxs) solid var(--color-border);
      background: color-mix(in srgb, var(--color-background) 85%, transparent);
      backdrop-filter: blur(var(--ni-20));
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

  .navbar-content-surfaces {
    display: grid;
    justify-items: center;
  }

  /*
    The page title takes the left, the content toggle follows it, the actions
    stay at the end. The toggle is the same node in the centre and here, only
    the layout around it changes, so it can slide between the two.
  */
  .trakt-navbar-actions.is-page-bar {
    .trakt-navbar-actions-left {
      flex: 0 1 auto;
    }

    .trakt-navbar-actions-center {
      flex: 1 1 auto;
      min-width: 0;
      display: flex;
      justify-content: flex-start;
    }

    .trakt-navbar-actions-right {
      flex: 0 0 auto;
    }
  }

  .trakt-navbar-actions.has-actions:not(.is-page-bar) {
    .trakt-navbar-actions-left {
      flex: 1;
    }

    .trakt-navbar-actions-right {
      flex: 1;
      justify-content: flex-end;
    }
  }
</style>
