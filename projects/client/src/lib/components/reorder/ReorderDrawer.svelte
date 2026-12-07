<script lang="ts" generics="T extends ReorderableItem">
  import ActionButton from "$lib/components/buttons/ActionButton.svelte";
  import Drawer from "$lib/components/drawer/Drawer.svelte";
  import CheckIcon from "$lib/components/icons/CheckIcon.svelte";
  import LoadingIndicator from "$lib/components/icons/LoadingIndicator.svelte";
  import ResetFiltersIcon from "$lib/components/icons/ResetFiltersIcon.svelte";
  import { ConfirmationType } from "$lib/features/confirmation/models/ConfirmationType.ts";
  import { useConfirm } from "$lib/features/confirmation/useConfirm.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import { useBackgroundFlash } from "$lib/stores/useBackgroundFlash.svelte";
  import { MEDIA_POSTER_PLACEHOLDER } from "$lib/utils/assets.ts";
  import { clamp } from "$lib/utils/number/clamp.ts";
  import { flip } from "svelte/animate";
  import { cubicOut } from "svelte/easing";
  import type { ReorderableItem } from "./ReorderableItem.ts";
  import type { ReorderDrawerProps } from "./ReorderDrawerProps.ts";
  import { itemOrderSignature } from "./_internal/itemOrderSignature.ts";
  import { moveReorderableItem } from "./_internal/moveReorderableItem.ts";
  import RankEditor from "./_internal/RankEditor.svelte";
  import { type DragGhost, reorderDrag } from "./_internal/reorderDrag.ts";
  import { scrollIntoViewWhen } from "./_internal/scrollIntoViewWhen.ts";
  import { sortByKeyOrder } from "./_internal/sortByKeyOrder.ts";

  const {
    items,
    isLoading,
    title,
    metaInfo,
    onClose,
    onApply,
    onApplied,
    posterAlt = (item) => m.image_alt_media_poster({ title: item.title }),
    hasPosters = true,
    isReorderable = true,
    hasPendingChanges = false,
    rowActions,
    reset,
  }: ReorderDrawerProps<T> = $props();

  const { confirm } = useConfirm();

  let localOrder = $state<{
    signature: string;
    keys: readonly string[];
  } | null>(null);
  let isApplying = $state(false);
  let draggedKey = $state<string | null>(null);
  let instantPosterKeys = $state<readonly string[]>([]);
  let placeholderIndex = $state<number | null>(null);
  let dragGhost = $state<DragGhost | null>(null);
  const movedRowFlash = useBackgroundFlash<string>();

  const rankSignature = $derived(itemOrderSignature(items));
  const itemsByKey = $derived(new Map(items.map((item) => [item.key, item])));
  const orderedItems = $derived(
    localOrder?.signature === rankSignature
      ? localOrder.keys.flatMap((key) => itemsByKey.get(key) ?? [])
      : items,
  );
  const orderedSignature = $derived(itemOrderSignature(orderedItems));
  const isLoaded = $derived(!isLoading);
  const hasChanges = $derived(
    isLoaded && (orderedSignature !== rankSignature || hasPendingChanges),
  );
  const canApply = $derived(hasChanges && !isApplying);
  const defaultOrderedItems = $derived(
    reset?.defaultOrder
      ? sortByKeyOrder({ items: orderedItems, order: reset.defaultOrder })
      : orderedItems,
  );
  const canReset = $derived(
    isLoaded &&
      reset != null &&
      !isApplying &&
      (reset.isCustomized ||
        itemOrderSignature(defaultOrderedItems) !== orderedSignature),
  );
  const draggedItem = $derived(
    orderedItems.find((item) => item.key === draggedKey),
  );
  const visibleItems = $derived(
    draggedKey == null
      ? orderedItems
      : orderedItems.filter((item) => item.key !== draggedKey),
  );
  const draggedItemRank = $derived(
    draggedKey == null
      ? null
      : (placeholderIndex ??
          orderedItems.findIndex((item) => item.key === draggedKey)) + 1,
  );
  const dragGhostStyle = $derived(
    dragGhost == null
      ? ""
      : `transform: translate(${dragGhost.left}px, ${dragGhost.top}px); width: ${dragGhost.width}px; height: ${dragGhost.height}px;`,
  );
  const renderRows = $derived.by(() => {
    const rows: (
      | { key: string; type: "placeholder" }
      | { key: string; type: "item"; item: T; rank: number }
    )[] = [];

    visibleItems.forEach((item, index) => {
      if (placeholderIndex === index) {
        rows.push({ key: "drag-placeholder", type: "placeholder" });
      }

      rows.push({
        key: item.key,
        type: "item",
        item,
        rank: itemRank(index),
      });
    });

    if (placeholderIndex === visibleItems.length) {
      rows.push({ key: "drag-placeholder", type: "placeholder" });
    }

    return rows;
  });

  function itemRank(index: number) {
    if (placeholderIndex == null || index < placeholderIndex) {
      return index + 1;
    }

    return index + 2;
  }

  function shouldAnimatePoster(item: T) {
    return !instantPosterKeys.includes(item.key);
  }

  function onDragStart(key: string, ghost: DragGhost, fromIndex: number) {
    draggedKey = key;
    dragGhost = ghost;
    placeholderIndex = fromIndex;
  }

  function onGhostMove(ghost: DragGhost) {
    dragGhost = ghost;
  }

  function onPlaceholderMove(index: number) {
    placeholderIndex = index;
  }

  function onDragEnd(
    key: string | null,
    finalIndex: number | null,
    cancelled: boolean,
  ) {
    if (!cancelled && key != null && finalIndex != null) {
      moveItemToIndex(key, finalIndex);
    }

    draggedKey = null;
    placeholderIndex = null;
    dragGhost = null;

    if (!cancelled && key != null) {
      movedRowFlash.flash(key);
    }
  }

  function moveItemToIndex(key: string, targetIndex: number) {
    const items = moveReorderableItem({
      items: orderedItems,
      key,
      targetIndex,
    });

    if (items === orderedItems) {
      return;
    }

    localOrder = {
      signature: rankSignature,
      keys: items.map((item) => item.key),
    };

    if (!instantPosterKeys.includes(key)) {
      instantPosterKeys = [...instantPosterKeys, key];
    }
  }

  function moveItemToRank(key: string, targetRank: number) {
    const currentIndex = orderedItems.findIndex((item) => item.key === key);
    const targetIndex =
      clamp({ value: targetRank, min: 1, max: orderedItems.length }) - 1;

    if (currentIndex < 0 || targetIndex === currentIndex) {
      return;
    }

    moveItemToIndex(key, targetIndex);
    movedRowFlash.flash(key);
  }

  function handleReset() {
    if (!reset) {
      return;
    }

    localOrder = {
      signature: rankSignature,
      keys: defaultOrderedItems.map((item) => item.key),
    };
    reset.onReset();
  }

  async function handleApply() {
    if (!canApply) {
      return;
    }

    isApplying = true;

    try {
      const result = await onApply(orderedItems);

      if (result) {
        onClose();
        await onApplied?.();
      }
    } catch {
      // drawer stays open for retry
    } finally {
      isApplying = false;
    }
  }

  function handleClose() {
    if (!hasChanges) {
      onClose();
      return;
    }

    confirm({
      type: ConfirmationType.DiscardChanges,
      onConfirm: onClose,
    })();
  }

  function dragGhostPortal(node: HTMLElement) {
    document.body.appendChild(node);

    return {
      destroy() {
        node.remove();
      },
    };
  }
</script>

{#snippet itemSummary(item: T, animatePoster = true)}
  <div class="item-summary">
    {#if hasPosters}
      <CrossOriginImage
        src={item.posterUrl ?? MEDIA_POSTER_PLACEHOLDER}
        alt={posterAlt(item)}
        animate={animatePoster}
        loading={animatePoster ? "lazy" : "eager"}
        classList="reorder-item-poster"
      />
    {/if}
    <div class="item-title">
      <span class="bold ellipsis">{item.title}</span>
      {#if item.subtitle}
        <span class="small secondary ellipsis">
          {item.subtitle}
        </span>
      {/if}
    </div>
  </div>
{/snippet}

{#snippet dragHandle()}
  <div class="drag-handle" aria-hidden="true">
    <span></span>
    <span></span>
    <span></span>
    <span></span>
    <span></span>
    <span></span>
  </div>
{/snippet}

<Drawer
  onClose={handleClose}
  {title}
  {metaInfo}
  size="large"
  headerVariant="overlay"
>
  {#snippet actions()}
    {#if reset}
      <ActionButton
        label={m.button_label_reset_to_default()}
        style="ghost"
        disabled={!canReset}
        onclick={handleReset}
      >
        <ResetFiltersIcon />
      </ActionButton>
    {/if}
    <ActionButton
      label={m.button_label_apply()}
      color="purple"
      disabled={!canApply}
      onclick={handleApply}
    >
      <CheckIcon />
    </ActionButton>
  {/snippet}

  <div class="reorder-drawer">
    {#if !isLoaded}
      <div class="reorder-loading" role="status" aria-live="polite">
        <LoadingIndicator size="large" />
        <p class="secondary bold">{m.yir_state_loading()}</p>
      </div>
    {:else if orderedItems.length === 0}
      <p class="secondary">{m.list_placeholder_empty()}</p>
    {:else}
      <table
        class="reorder-table"
        class:is-static={!isReorderable}
        class:has-row-actions={rowActions != null && isReorderable}
      >
        <tbody
          use:reorderDrag={{
            getItems: () => orderedItems,
            onDragStart,
            onGhostMove,
            onPlaceholderMove,
            onDragEnd,
          }}
          class:has-active-drag={draggedKey != null}
        >
          {#each renderRows as row (row.key)}
            {@const isFlashing = row.type === "item" &&
            row.item.key === movedRowFlash.flashing}
            <tr
              data-reorder-key={row.type === "item" ? row.item.key : undefined}
              class:drag-placeholder={row.type === "placeholder"}
              class:is-flashing={isFlashing}
              onanimationend={movedRowFlash.clear}
              use:scrollIntoViewWhen={isFlashing}
              animate:flip={{ duration: 220, easing: cubicOut }}
            >
              {#if isReorderable}
                <td class="rank-cell">
                  {#if row.type === "item"}
                    <RankEditor
                      rank={row.rank}
                      total={orderedItems.length}
                      title={row.item.title}
                      onMove={(targetRank) =>
                        moveItemToRank(row.item.key, targetRank)}
                    />
                  {/if}
                </td>
              {/if}
              <td>
                {#if row.type === "item"}
                  {@render itemSummary(row.item, shouldAnimatePoster(row.item))}
                {:else}
                  <div class="placeholder-space"></div>
                {/if}
              </td>
              <td class="actions-cell">
                {#if row.type === "item"}
                  <div class="reorder-actions">
                    {@render rowActions?.(row.item)}
                    {#if isReorderable}
                      {@render dragHandle()}
                    {/if}
                  </div>
                {/if}
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    {/if}
  </div>

  {#if draggedItem && dragGhost && draggedItemRank != null}
    <div
      class="drag-ghost"
      style={dragGhostStyle}
      aria-hidden="true"
      inert
      use:dragGhostPortal
    >
      <div class="ghost-cell rank-cell">
        <span class="bold">#{draggedItemRank}</span>
      </div>
      <div class="ghost-cell">
        {@render itemSummary(draggedItem, false)}
      </div>
      <div class="ghost-cell actions-cell">
        <div class="reorder-actions">
          {@render rowActions?.(draggedItem)}
          {@render dragHandle()}
        </div>
      </div>
    </div>
  {/if}
</Drawer>

<style lang="scss">
  .reorder-drawer {
    --reorder-row-background: var(--color-card-background);
    --reorder-placeholder-border: var(--border-thickness-xxs) dashed
      color-mix(in srgb, var(--color-background-purple) 48%, transparent);

    min-height: 100%;
    padding-bottom: var(--gap-m);
    display: flex;
    flex-direction: column;
    gap: var(--gap-s);
  }

  .reorder-loading {
    min-height: var(--ni-220);
    display: grid;
    align-content: center;
    justify-items: center;
    gap: var(--gap-xs);
  }

  .reorder-table {
    width: 100%;
    table-layout: fixed;
    border-collapse: separate;
    border-spacing: 0 calc((var(--gap-xs) + var(--gap-s)) / 2);
  }

  td {
    box-sizing: border-box;
    position: relative;
    padding: var(--ni-8);
    text-align: start;
    vertical-align: middle;
  }

  tbody {
    tr {
      scroll-margin-block-start: var(--drawer-header-overlay-height);
      scroll-margin-block-end: var(--gap-m);

      cursor: default;
      filter: drop-shadow(
        var(--ni-1) var(--ni-1) var(--ni-4)
          color-mix(in srgb, var(--color-shadow) 10%, transparent)
      );
      transition: opacity var(--transition-increment) ease-in-out;
    }

    &.has-active-drag {
      tr:not(.drag-placeholder) {
        opacity: var(--de-emphasized-opacity);
      }
    }

    td {
      user-select: none;
      -webkit-user-select: none;
      background: var(--reorder-row-background);

      &:first-child {
        border-start-start-radius: var(--border-radius-m);
        border-end-start-radius: var(--border-radius-m);
      }

      &:last-child {
        border-start-end-radius: var(--border-radius-m);
        border-end-end-radius: var(--border-radius-m);
      }
    }
  }

  .drag-placeholder {
    cursor: grabbing;
    filter: none;
    pointer-events: none;

    td {
      background: transparent;

      &::after {
        content: "";
        position: absolute;
        inset: 0;
        box-sizing: border-box;
        pointer-events: none;
        border-top: var(--reorder-placeholder-border);
        border-bottom: var(--reorder-placeholder-border);
      }

      &:first-child {
        &::after {
          border-inline-start: var(--reorder-placeholder-border);
          border-start-start-radius: var(--border-radius-m);
          border-end-start-radius: var(--border-radius-m);
        }
      }

      &:last-child {
        &::after {
          border-inline-end: var(--reorder-placeholder-border);
          border-start-end-radius: var(--border-radius-m);
          border-end-end-radius: var(--border-radius-m);
        }
      }
    }
  }

  .is-flashing td {
    &::after {
      content: "";
      position: absolute;
      inset: 0;
      pointer-events: none;
      background: var(--color-background-purple);
      opacity: 0;
      animation: background-flash var(--animation-duration-background-flash)
        ease-out;
    }

    &:first-child::after {
      border-start-start-radius: var(--border-radius-m);
      border-end-start-radius: var(--border-radius-m);
    }

    &:last-child::after {
      border-start-end-radius: var(--border-radius-m);
      border-end-end-radius: var(--border-radius-m);
    }
  }

  .placeholder-space {
    min-height: calc(var(--ni-40) * 1.5);
  }

  .rank-cell {
    width: var(--ni-72);
    text-align: center;
    font-variant-numeric: tabular-nums;
  }

  .actions-cell {
    width: var(--ni-56);
  }

  .reorder-table.has-row-actions .actions-cell {
    width: var(--ni-96);
  }

  .reorder-table.is-static td:first-child {
    padding-inline-start: var(--ni-12);
  }

  .item-summary {
    min-width: 0;
    display: flex;
    align-items: center;
    gap: var(--gap-xs);
  }

  .item-summary :global(.reorder-item-poster) {
    width: var(--ni-40);
    aspect-ratio: 2 / 3;
    object-fit: cover;
    flex-shrink: 0;
    border-radius: var(--border-radius-s);
    background-color: var(--color-surface-button-disabled);
    pointer-events: none;
    -webkit-user-drag: none;
  }

  .item-title {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: var(--gap-micro);
  }

  .reorder-actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: var(--ni-2);
  }

  .drag-handle {
    all: unset;
    width: var(--ni-32);
    height: var(--ni-32);
    flex-shrink: 0;
    display: grid;
    grid-template-columns: repeat(2, var(--ni-4));
    grid-template-rows: repeat(3, var(--ni-4));
    place-content: center;
    gap: var(--ni-3);
    border-radius: var(--border-radius-m);
    color: var(--color-text-secondary);
    cursor: grab;
    touch-action: none;

    span {
      width: var(--ni-4);
      height: var(--ni-4);
      border-radius: 50%;
      background: currentColor;
    }
  }

  .drag-ghost {
    position: fixed;
    top: 0;
    left: 0;
    z-index: calc(var(--layer-top) + 1);
    pointer-events: none;

    display: grid;
    grid-template-columns: var(--ni-72) minmax(0, 1fr) auto;
    align-items: center;
    box-sizing: border-box;

    border-radius: var(--border-radius-m);
    background: var(--color-card-background);
    box-shadow: var(--shadow-menu);
    color: var(--color-text-primary);
    opacity: 1;
    overflow: hidden;
    will-change: transform;

    .ghost-cell {
      box-sizing: border-box;
      min-width: 0;
      padding: var(--ni-8);
    }

    .drag-handle {
      color: var(--color-text-primary);
    }
  }
</style>
