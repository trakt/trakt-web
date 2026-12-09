<script lang="ts">
  import "$lib/features/edit-mode/edit-mode.css";
  import EditModeVisibilityButton from "$lib/features/edit-mode/EditModeVisibilityButton.svelte";
  import { useEditMode } from "$lib/features/edit-mode/useEditMode";
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag.ts";
  import { useFeatureFlag } from "$lib/features/feature-flag/useFeatureFlag.ts";
  import { useDiscover } from "$lib/features/filters/useDiscover";
  import * as m from "$lib/features/i18n/messages.ts";
  import BannerContainer from "$lib/sections/banner/_internal/BannerContainer.svelte";
  import {
    dashboardDrawerNavigation,
    DashboardDrawers,
  } from "../dashboard/_internal/dashboardDrawerNavigation";
  import StreakCard from "./_internal/StreakCard.svelte";
  import StreakSectionHeader from "./_internal/StreakSectionHeader.svelte";
  import StreakShelfHost from "./_internal/StreakShelfHost.svelte";
  import { useStreak } from "./_internal/useStreak";
  import { useStreakWeek } from "./_internal/useStreakWeek.ts";

  const { mode } = useDiscover();

  const id = "daily-streak";
  const { isEditMode, section } = useEditMode();
  const {
    isHidden,
    toggle: toggleHidden,
    attach: attachEditMode,
  } = $derived(section(id));

  const {
    streakCount,
    bestCount,
    isLoading: isStreakLoading,
    milestone,
  } = $derived(useStreak({ mode: $mode }));
  const {
    week,
    isLoading: isWeekLoading,
    isPunched,
  } = $derived(useStreakWeek({ mode: $mode }));
  const { buildDrawerLink } = dashboardDrawerNavigation();
  const drilldownLink = $derived(buildDrawerLink(DashboardDrawers.Streak));

  const isLoading = $derived($isStreakLoading || $isWeekLoading);

  const { isEnabled } = useFeatureFlag();
  const isEditModeEnabled = $derived(isEnabled(FeatureFlag.EditMode));
  const isShelfEnabled = $derived(isEnabled(FeatureFlag.StreakShelf));
</script>

{#snippet editAction()}
  <EditModeVisibilityButton
    isHidden={$isHidden}
    label={$isHidden
      ? m.button_label_show_section({
          section: m.drawer_title_streak_activity(),
        })
      : m.button_label_hide_section({
          section: m.drawer_title_streak_activity(),
        })}
    onclick={toggleHidden}
  />
{/snippet}

{#if !$isEditModeEnabled || $isEditMode || !$isHidden}
  {#if isLoading || $week}
    <BannerContainer
      variant="fluid"
      action={$isEditMode ? editAction : undefined}
    >
      <div class="trakt-streak-callout" {@attach attachEditMode}>
        <StreakSectionHeader isLinkDisabled={$isEditMode} />

        {#if isLoading}
          <div
            class="trakt-streak-skeleton"
            class:is-shelf={$isShelfEnabled}
          ></div>
        {:else if $week}
          {#if $isShelfEnabled}
            <StreakShelfHost
              {mode}
              count={$streakCount}
              best={$bestCount}
              week={$week}
              milestone={$milestone ?? null}
              isPunched={$isPunched}
              isLinkDisabled={$isEditMode}
              href={drilldownLink.href}
            />
          {:else}
            <StreakCard
              count={$streakCount}
              week={$week}
              milestone={$milestone ?? null}
              isPunched={$isPunched}
              isLinkDisabled={$isEditMode}
              href={drilldownLink.href}
            />
          {/if}
        {/if}
      </div>
    </BannerContainer>
  {/if}
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-streak-callout {
    container: streak-card / inline-size;

    display: flex;
    flex-direction: column;
    gap: var(--list-header-gap);
  }

  // TODO: extract shared skeleton shimmer mixin (see also SkeletonCard.svelte)
  .trakt-streak-skeleton {
    min-height: var(--ni-64);
    border-radius: var(--border-radius-xl);
    background-color: var(--color-segmented-track-background);
    box-shadow: inset 0 0 0 var(--border-thickness-xxs)
      var(--color-segmented-track-border);
    position: relative;
    overflow: hidden;

    @container streak-card (max-width: 759px) {
      min-height: var(--ni-60);
    }

    &.is-shelf {
      min-height: calc(108 * var(--ni-1));

      @container streak-card (max-width: 849px) {
        min-height: var(--ni-160);
      }
    }

    &::after {
      content: "";
      position: absolute;
      top: 0;
      width: 300%;
      height: 100%;
      transform: translateX(100%);
      animation: slide calc(20 * var(--transition-increment)) infinite;
      background: linear-gradient(
        110deg,
        transparent 0%,
        transparent 30%,
        color-mix(in srgb, var(--color-foreground) 50%, transparent) 50%,
        transparent 70%,
        transparent 100%
      );
      opacity: 0.2;
    }
  }
</style>
