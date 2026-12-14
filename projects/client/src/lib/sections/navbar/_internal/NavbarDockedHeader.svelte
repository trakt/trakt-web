<script lang="ts">
  import ListLabel from "$lib/components/lists/ListLabel.svelte";
  import DiscoverPills from "$lib/sections/discover/DiscoverPills.svelte";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import { fade } from "svelte/transition";
  import { useNavbarState } from "../useNavbarState";
  import type { DockedHeaderPlan } from "./toDockedHeaderPlan.ts";

  const {
    mode,
    showPills,
  }: { mode: Exclude<DockedHeaderPlan["header"], "none">; showPills: boolean } =
    $props();

  const { state: navbarState } = useNavbarState();

  const isReducedMotion = useMedia(WellKnownMediaQuery.reducedMotion);
  const fadeOptions = $derived({ duration: $isReducedMotion ? 0 : 150 });
  const isTitle = $derived(mode === "title");
  const dockedMetaInfo = $derived(
    isTitle ? undefined : $navbarState.header?.dockedMetaInfo,
  );
</script>

{#if $navbarState.header?.title}
  <div class="trakt-navbar-docked-header" in:fade|global={fadeOptions}>
    <div class="docked-header-title" class:is-title={isTitle}>
      {#if !showPills}
        <h1 class="docked-header-page-title ellipsis">
          {$navbarState.header.title}
        </h1>
      {/if}
      <span class="docked-header-label">
        <span class="docked-header-label-text" aria-hidden="true">
          <ListLabel title={$navbarState.header.title} />
        </span>
        {#if dockedMetaInfo}
          <span class="docked-header-meta">
            {@render dockedMetaInfo()}
          </span>
        {/if}
      </span>
    </div>
    <!-- Page controls sit beside the title, as in NavbarHeader; only the
         global icons (entries, filters) stay on the far side. -->
    {#if $navbarState.header.titleActions || $navbarState.header.actions}
      <div class="docked-header-title-actions">
        {@render $navbarState.header.titleActions?.()}
        {@render $navbarState.header.actions?.()}
      </div>
    {/if}
    {#if showPills && $navbarState.contentToggle === "discover"}
      <DiscoverPills counts={$navbarState.contentCounts} />
    {/if}
  </div>
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-navbar-docked-header {
    display: flex;
    align-items: center;
    gap: var(--gap-s);
    min-width: 0;
  }

  .docked-header-title {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    align-items: center;
    min-width: 0;
  }

  /*
    Both layers stay in the cell so its width never changes between the title
    and the label: whatever sits after it does not jump when the bar docks.
  */
  .docked-header-page-title,
  .docked-header-label {
    grid-area: 1 / 1;
    transition: opacity var(--transition-increment) ease-in-out;
  }

  .docked-header-label {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: var(--gap-xxs);
    min-width: 0;
    overflow: hidden;
  }

  .docked-header-label-text {
    display: flex;
    align-items: center;
    min-width: 0;
    max-width: 100%;
  }

  .docked-header-meta {
    display: flex;
    align-items: center;
    min-height: var(--ni-20);
  }

  .docked-header-title-actions {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    gap: var(--gap-xs);
  }

  .docked-header-title:not(.is-title) .docked-header-page-title,
  .docked-header-title.is-title .docked-header-label {
    opacity: 0;
    pointer-events: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .docked-header-page-title,
    .docked-header-label {
      transition: none;
    }
  }

  /* Set on the heading itself: the global sheet sizes every bare heading. */
  .docked-header-page-title {
    font-size: var(--ni-24);
    font-weight: 800;
    line-height: 1.15;
    letter-spacing: var(--tracking-title-document);
    color: var(--color-text-primary);

    @include for-mobile {
      font-size: var(--ni-20);
    }
  }
</style>
