<script lang="ts">
  import { Tabs } from "bits-ui";
  import { languageTag } from "$lib/features/i18n";
  import { toHumanNumber } from "$lib/utils/formatting/number/toHumanNumber";
  import { lineClamp } from "../text/lineClamp";
  import type { TabViewProps } from "./models/TabViewProps";

  const {
    value,
    tabs,
    onChange,
    tabPosition = "top",
    ariaLabel,
    panel,
  }: TabViewProps = $props();

  const activeIndex = $derived(tabs.findIndex((t) => t.value === value));
</script>

<div
  class="trakt-tab-view"
  data-tab-position={tabPosition}
  style="--tab-count: {tabs.length}; --active-index: {activeIndex}"
>
  <!-- Bound through the prop, so a click asks for the change instead of
       making it: the content never sees a value it does not match, which
       would hide it for the frame before the owner catches up. -->
  <Tabs.Root bind:value={
      () => value,
      (next) => {
        onChange(next);
      }
    } class="trakt-tabs-root">
    <Tabs.List class="trakt-tabs-list" aria-label={ariaLabel}>
      <div class="trakt-tab-indicator"></div>
      {#each tabs as tab (tab.value)}
        <Tabs.Trigger class="trakt-tab-trigger" value={tab.value}>
          {#if tab.icon}
            <span class="trakt-tab-icon">
              {@render tab.icon()}
            </span>
          {/if}
          <span
            class="trakt-tab-label capitalize ellipsis"
            use:lineClamp={{ lines: 2 }}
          >
            {tab.label}
          </span>
          {#if tab.count != null}
            <span class="trakt-tab-count small secondary">
              {toHumanNumber(tab.count, languageTag())}
            </span>
          {/if}
        </Tabs.Trigger>
      {/each}
    </Tabs.List>
    {#if panel}
      <Tabs.Content {value}>
        {#snippet child({ props })}
          <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
          <div {...props} class="trakt-tab-content" tabindex={-1}>
            {@render panel(value)}
          </div>
        {/snippet}
      </Tabs.Content>
    {:else}
      {#each tabs as tab (tab.value)}
        <Tabs.Content value={tab.value}>
          {#snippet child({ props })}
            {#if tab.value === value || tab.keepMounted}
              <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
              <div {...props} class="trakt-tab-content" tabindex={-1}>
                {@render tab.content?.()}
              </div>
            {/if}
          {/snippet}
        </Tabs.Content>
      {/each}
    {/if}
  </Tabs.Root>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-tab-view {
    @include glass-segmented-recipe;

    --tab-height: var(--ni-40);
    --tab-list-padding: var(--ni-4);
    --tab-list-gap: var(--ni-0);
    --tab-list-radius: calc(var(--tab-height) / 2 + var(--tab-list-padding));
    --tab-radius: calc(var(--tab-height) / 2);

    :global(.trakt-tabs-root) {
      display: flex;
      flex-direction: column;
      gap: var(--gap-m);
    }

    :global(.trakt-tabs-list) {
      background-color: var(--glass-track-fill);
      box-shadow: var(--glass-track-shadow);
      padding: var(--tab-list-padding);
      border-radius: var(--tab-list-radius);

      display: grid;
      grid-template-columns: repeat(var(--tab-count), minmax(0, 1fr));
      gap: var(--tab-list-gap);

      position: relative;
    }

    .trakt-tab-indicator {
      --horizontal-padding: calc(2 * var(--tab-list-padding));
      --total-gap-size: calc((var(--tab-count) - 1) * var(--tab-list-gap));
      --available-width: calc(
        100% - var(--horizontal-padding) - var(--total-gap-size)
      );
      --tab-width: calc(var(--available-width) / var(--tab-count));

      position: absolute;
      margin-inline-start: var(--tab-list-padding);

      top: var(--tab-list-padding);
      bottom: var(--tab-list-padding);
      inset-inline-start: 0;
      width: var(--tab-width);
      transform: translateX(
        calc(
          var(--rtl-sign) * var(--active-index) * (100% + var(--tab-list-gap))
        )
      );

      background: var(--glass-thumb-fill);
      box-shadow: var(--glass-thumb-shadow);
      border-radius: var(--tab-radius);

      transition: var(--glass-thumb-transition);
      will-change: transform;
      pointer-events: none;
    }

    :global(.trakt-tab-trigger) {
      -webkit-tap-highlight-color: transparent;

      display: flex;
      align-items: center;
      justify-content: center;
      gap: var(--gap-xxs);

      min-height: var(--tab-height);
      position: relative;

      border: none;
      background-color: transparent;

      color: var(--glass-text);
      border-radius: var(--tab-radius);

      transition: color var(--transition-increment) ease-in-out;

      &[data-state="inactive"] {
        cursor: pointer;
      }

      &:focus-visible {
        outline: var(--border-thickness-xs) solid currentColor;
        outline-offset: calc(-1 * var(--border-thickness-xs));
      }
    }

    /* Spelled out in full: an `&` state nested under :global() is pruned. */
    :global(.trakt-tab-trigger[data-state="active"]) {
      color: var(--glass-text-active);
    }

    :global(.trakt-tab-trigger:hover:not([data-state="active"])) {
      color: var(--glass-text-active);
    }

    .trakt-tab-icon {
      display: flex;
      flex-shrink: 0;

      :global(svg) {
        width: var(--ni-16);
        height: var(--ni-16);
      }
    }

    // Sized on the span itself: the app types every bare span as body text.
    .trakt-tab-label {
      font-size: calc(var(--ni-14) + var(--ni-1));
      font-weight: 700;
    }

    .trakt-tab-count {
      flex-shrink: 0;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
    }

    .trakt-tab-content {
      padding: 0 var(--ni-8);
    }

    &[data-tab-position="bottom"] {
      :global(.trakt-tabs-root) {
        flex-direction: column-reverse;
      }
    }
  }
</style>
