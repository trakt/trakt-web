<script lang="ts">
  import CaretRightIcon from "$lib/components/icons/CaretRightIcon.svelte";
  import { useEditMode } from "$lib/features/edit-mode/useEditMode";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { DeviceProps } from "$lib/guards/_internal/DeviceProps";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import type { Snippet } from "svelte";
  import ListLabel from "./ListLabel.svelte";
  import ListDrilldownAction from "./ListDrilldownAction.svelte";
  import type { ListHeaderProps } from "./ListHeaderProps.ts";

  type ListHeaderOwnProps = ListHeaderProps & {
    titleAction?: Snippet;
    disabled?: boolean;
  } & HTMLElementProps;

  const {
    title,
    headingLevel,
    subtitle,
    metaInfo,
    titleBadge,
    actions,
    navigationType,
    drilldown,
    listActions,
    collapse,
    count,
    filters,
    filtersFit = "own",
    titleAction: externalTitleAction,
    disabled,
    ...props
  }: ListHeaderOwnProps = $props();

  const { isEditMode } = useEditMode();

  const viewAll = $derived(
    $isEditMode || drilldown?.mode === "disabled" ? undefined : drilldown,
  );
</script>

{#snippet titleAction({ device }: DeviceProps)}
  {#if externalTitleAction}
    <RenderFor audience="all" {device}>
      {@render externalTitleAction()}
    </RenderFor>
  {/if}
{/snippet}

<div class="trakt-list-inset-title" {...props}>
  <div
    class="list-header"
    data-filters-fit={filtersFit}
    class:has-filters={Boolean(filters)}
    class:has-subtitle={Boolean(subtitle)}
  >
    <div class="label-start">
      <div class="label-line">
        {@render titleAction({ device: ["desktop", "tablet-lg"] })}

        {#if collapse}
          <button
            type="button"
            class="label-toggle"
            aria-expanded={!collapse.isCollapsed}
            aria-label={collapse.label}
            onclick={collapse.toggle}
          >
            <ListLabel {title} {subtitle} {count} />
            <span class="label-caret" aria-hidden="true">
              <CaretRightIcon />
            </span>
          </button>
        {:else}
          <svelte:element
            this={headingLevel ? `h${headingLevel}` : "div"}
            class="label-plain"
          >
            <ListLabel {title} {subtitle} {count} />
          </svelte:element>
        {/if}

        {#if titleBadge}
          {@render titleBadge()}
        {/if}

        {@render titleAction({ device: ["mobile", "tablet-sm"] })}

        {#if filters && !collapse?.isCollapsed}
          <div class="list-filters">{@render filters()}</div>
        {/if}
      </div>

      {#if metaInfo}
        <div class="label-meta">{@render metaInfo()}</div>
      {/if}
    </div>

    <div class="label-end">
      {#if actions}
        <div class="list-actions" data-dpad-navigation={navigationType}>
          {@render actions()}
        </div>
      {/if}

      {#if viewAll}
        <div class="view-all">
          <ListDrilldownAction drilldown={viewAll} {disabled}>
            <span class="view-all-pill">
              <span class="view-all-text">
                {viewAll.isExpanded ? m.text_show_less() : m.text_view_all()}
              </span>
              <span class="view-all-caret" data-expanded={viewAll.isExpanded}>
                <CaretRightIcon />
              </span>
            </span>
          </ListDrilldownAction>
        </div>
      {/if}
    </div>
  </div>

  {@render listActions?.()}
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-list-inset-title {
    margin-block: 0;
    margin-inline: var(--layout-distance-side);
  }

  .list-header {
    --list-header-row-height: var(--ni-40);

    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--gap-s);
    min-height: var(--list-header-row-height);
    user-select: none;

    /* The first line matches the filters' 44px row, so when they wrap, View
       all stays level with the label. */
    &.has-filters {
      --list-header-row-height: var(--ni-44);
    }

    &.has-filters[data-filters-fit="row"] {
      --list-header-row-height: var(--ni-40);

      .list-filters {
        margin-block: calc((var(--ni-40) - var(--ni-44)) * 0.5);
      }
    }
  }

  .label-start {
    flex: 1 1 auto;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    min-width: 0;
  }

  /* On a narrow screen the filters wrap under the label rather than squeeze it. */
  .label-line {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    column-gap: calc(var(--gap-s) + var(--ni-4));
    row-gap: 0;
    min-width: 0;
    max-width: 100%;
  }

  .list-filters {
    display: flex;
    align-items: center;
    gap: var(--gap-xs);
    min-width: 0;
    max-width: 100%;
  }

  /* Level with the label's own line, even with a credit under the label. */
  .label-end {
    flex-shrink: 0;
    align-self: flex-start;
    display: flex;
    align-items: center;
    gap: var(--gap-xs);
    min-height: var(--list-header-row-height);

    :global(.trakt-action-button) {
      --button-size: var(--ni-32);
    }
  }

  .list-actions {
    display: flex;
    gap: var(--gap-xs);
    align-items: center;
  }

  .label-meta {
    display: flex;
    align-items: center;
    padding-block-end: var(--ni-8);
    color: var(--color-text-secondary);

    :global(.trakt-link) {
      text-decoration: none;
    }

    &:empty {
      display: none;
    }
  }

  .label-plain {
    margin: 0;
    font: inherit;
  }

  .label-plain,
  .label-toggle {
    display: flex;
    align-items: center;
    min-width: 0;
    min-height: var(--list-header-row-height);
  }

  .label-toggle {
    appearance: none;
    -webkit-tap-highlight-color: transparent;
    background: none;
    border: none;
    margin: 0;
    padding: 0;
    font: inherit;
    color: inherit;
    cursor: pointer;
    gap: var(--gap-micro);

    &:focus-visible {
      outline: var(--border-thickness-xs) solid var(--color-input-focus);
      outline-offset: var(--ni-2);
      border-radius: var(--border-radius-s);
    }
  }

  /* Hidden while the list is open; a folded list always shows how to reopen it. */
  .label-caret {
    display: flex;
    color: var(--color-text-secondary);
    opacity: 0;

    /* The glyph already mirrors under RTL, so the turn to "down" flips too. */
    transform: rotate(calc(var(--rtl-sign) * 90deg));
    transition: var(--transition-increment) ease-in-out;
    transition-property: color, opacity, transform;

    :global(svg) {
      width: var(--ni-8);
      height: var(--ni-8);
    }
  }

  .label-toggle[aria-expanded="false"] .label-caret {
    opacity: 1;
    transform: none;
  }

  @include for-mouse {
    .label-toggle:hover .label-caret {
      opacity: 1;
      color: var(--color-text-primary);
    }
  }

  /* Bare caps in the unselected pills' grey at rest; on hover the house wash
     and chevron nudge. A fitted row ends its last poster one list gap short
     of the header's edge, so the chevron's tip (2px inside its box) is pulled
     onto that line. The link keeps the full row height as its hit area. */
  .view-all {
    --view-all-padding-end: var(--ni-10);

    display: flex;
    margin-inline-end: calc(
      var(--list-gap) - var(--view-all-padding-end) - var(--ni-2)
    );

    :global(.trakt-link),
    :global(.trakt-list-drilldown-action) {
      display: flex;
      align-items: center;
      min-height: var(--list-header-row-height);

      text-decoration: none;
      color: var(--color-text-secondary);
      transition: color var(--transition-increment) ease-in-out;
    }

    :global(.trakt-link:focus-visible),
    :global(.trakt-list-drilldown-action:focus-visible) {
      outline: none;
    }

    :global(.trakt-link:focus-visible .view-all-pill),
    :global(.trakt-list-drilldown-action:focus-visible .view-all-pill) {
      outline: var(--border-thickness-xs) solid var(--color-input-focus);
      outline-offset: var(--ni-2);
    }

    :global(.trakt-link:active .view-all-pill),
    :global(.trakt-list-drilldown-action:active .view-all-pill) {
      transform: scale(0.97);
    }

    .view-all-pill {
      display: inline-flex;
      align-items: center;
      gap: var(--ni-6);
      height: calc(var(--ni-24) + var(--ni-2));
      padding-inline: var(--ni-12) var(--view-all-padding-end);

      border-radius: var(--border-radius-pill);
      transition:
        transform var(--transition-increment) ease-out,
        background-color var(--transition-increment) ease-in-out;
    }

    /* Set on the span itself: the global sheet sizes every bare span. */
    .view-all-text {
      @include label;
      line-height: 1;
      white-space: nowrap;
    }

    /* Summary sections set the hook to none on phone; the link keeps its label. */
    .list-header.has-filters &,
    .list-header.has-subtitle & {
      .view-all-text {
        display: var(--filtered-view-all-text-display, inline);
      }


      :global(.trakt-link),
      :global(.trakt-list-drilldown-action) {
        justify-content: center;
        min-width: var(--filtered-view-all-min-width, 0);
      }
    }

    :global(svg) {
      flex-shrink: 0;
      width: var(--ni-10);
      height: var(--ni-10);
    }

    .view-all-caret {
      display: inline-flex;

      &[data-expanded="true"] {
        transform: rotate(-90deg);
      }
    }

    @include for-mouse {
      :global(.trakt-link:hover),
      :global(.trakt-list-drilldown-action:hover) {
        color: var(--color-text-primary);
      }

      :global(.trakt-link:hover .view-all-pill),
      :global(.trakt-list-drilldown-action:hover .view-all-pill) {
        background-color: color-mix(
          in srgb,
          var(--color-foreground) 10%,
          transparent
        );
      }

    }
  }
</style>
