<script lang="ts">
  import { DpadNavigationType } from "$lib/features/navigation/models/DpadNavigationType.ts";
  import OnboardingRing from "$lib/features/onboarding/OnboardingRing.svelte";
  import { toOnboardingLabel } from "$lib/features/onboarding/toOnboardingLabel.ts";
  import Tooltip from "$lib/components/tooltip/Tooltip.svelte";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import type { OnboardingState } from "$lib/features/onboarding/models/OnboardingState.ts";

  const {
    active,
    openDrawer,
    trackerGlyph,
  }: Pick<OnboardingState, "active" | "openDrawer" | "trackerGlyph"> = $props();

  const isMouse = useMedia(WellKnownMediaQuery.mouse);

  const progress = $derived($active?.progress ?? null);
  const label = $derived(toOnboardingLabel(progress));
</script>

{#if $active && progress}
  <div class="trakt-onboarding-navbar-entry">
    <Tooltip
      content={label}
      variant="compact"
      side="bottom"
      disabled={!$isMouse}
    >
      <button
        class="entry-button"
        type="button"
        aria-label={label}
        data-dpad-navigation={DpadNavigationType.Item}
        onclick={openDrawer}
      >
        <OnboardingRing
          {progress}
          orbOrigin={$trackerGlyph}
          onFinished={$active?.dismiss}
        />
      </button>
    </Tooltip>
  </div>
{/if}

<style lang="scss">
  .trakt-onboarding-navbar-entry {
    --nav-icon-size: var(--ni-24);

    display: grid;
    border-radius: inherit;

    .entry-button {
      display: grid;
      place-items: center;
      width: var(--navbar-entry-size);
      height: var(--navbar-entry-size);
      padding: 0;
      border: none;
      border-radius: inherit;
      background: none;
      color: var(--color-text-primary);
      font: inherit;
      cursor: pointer;

      &:focus-visible {
        outline: var(--border-thickness-xs) solid var(--color-link-active);
        outline-offset: var(--ni-2);
      }
    }
  }
</style>
