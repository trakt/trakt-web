<script lang="ts" generics="T extends { key: string }">
  import { writable } from "$lib/utils/store/WritableSubject";
  import { onMount, type Snippet } from "svelte";
  import "../_internal/list.css";
  import { gridListContext } from "./_internal/gridListContext.ts";
  import ListHeader from "../ListHeader.svelte";
  import LetterGroupHeader from "../LetterGroupHeader.svelte";
  import type { ListProps } from "../ListProps";

  type PageListProps<T> = Omit<ListProps<T>, "title"> & {
    empty?: Snippet;
    title?: string;
    metaInfo?: Snippet;
    promotedItems?: T[];
    leadingItem?: Snippet;
    listActions?: Snippet;
    sizing?: "default" | "auto" | "cover";
    groupBy?: (item: T) => string;
    groupHeader?: Snippet<[string, number]>;
    groupHeaderAlign?: "center" | "start";
  };

  const {
    items,
    promotedItems = [],
    leadingItem,
    title,
    item,
    ctaItem,
    actions,
    empty,
    metaInfo,
    listActions,
    sizing = "default",
    groupBy,
    groupHeader,
    groupHeaderAlign = "center",
  }: PageListProps<T> = $props();

  gridListContext.set(true);

  const isMounted = writable(false);

  onMount(() => {
    isMounted.set(true);
  });

  const promotedKeys = $derived(new Set(promotedItems.map(({ key }) => key)));

  const firstIndexByKey = $derived(
    new Map(items.map(({ key }, index) => [key, index] as const).reverse()),
  );

  const uniqueItems = $derived(
    items.filter(
      ({ key }, index) =>
        !promotedKeys.has(key) && firstIndexByKey.get(key) === index,
    ),
  );

  type ItemGroup = { id: string; key: string; groupItems: T[] };

  const groupedItems = $derived.by(() => {
    if (!groupBy) return null;

    return uniqueItems.reduce<ItemGroup[]>((acc, item) => {
      const key = groupBy(item);
      const openGroup = acc.at(-1);

      if (openGroup?.key === key) {
        openGroup.groupItems.push(item);
        return acc;
      }

      acc.push({ id: item.key, key, groupItems: [item] });
      return acc;
    }, []);
  });
</script>

<section class="trakt-grid-list-container" data-sizing={sizing}>
  {#if title}
    <ListHeader {title} {metaInfo} {actions} {listActions} />
  {/if}

  {#if uniqueItems.length > 0 || promotedItems.length > 0 || leadingItem}
    <div
      class="trakt-list-item-container trakt-list-items"
      role={groupBy ? "none" : "list"}
    >
      {@render leadingItem?.()}
      {#each promotedItems as i (i.key)}
        {@render item(i)}
      {/each}
      {#if groupedItems}
        {#each groupedItems as group (group.id)}
          <div class="group-header" data-align={groupHeaderAlign}>
            {#if groupHeader}
              {@render groupHeader(group.key, group.groupItems.length)}
            {:else}
              <LetterGroupHeader letter={group.key} />
            {/if}
          </div>
          {#each group.groupItems as i (i.key)}
            {@render item(i)}
          {/each}
        {/each}
      {:else}
        {#each uniqueItems as i (i.key)}
          {@render item(i)}
        {/each}
      {/if}
      {@render ctaItem?.()}
    </div>
  {:else if empty != null && $isMounted}
    <div class="grid-list-empty-state">
      {@render empty()}
    </div>
  {/if}
</section>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-grid-list-container {
    contain: layout;

    /* Clips horizontally the same way as hidden,
    but without affecting overflow-y */
    overflow-x: clip;

    display: flex;
    flex-direction: column;

    gap: var(--list-header-gap);

    &[data-sizing="auto"],
    &[data-sizing="cover"] {
      .trakt-list-items {
        grid-template-columns: repeat(
          auto-fill,
          minmax(var(--width-item), 1fr)
        );
      }
    }

    &[data-sizing="auto"] .trakt-list-items :global(.trakt-card) {
      --width-override-card: 100%;
    }

    &[data-sizing="cover"] .trakt-list-items {
      justify-items: center;
    }
  }

  .trakt-list-items {
    display: grid;
    grid-template-columns: repeat(auto-fill, var(--width-item));

    justify-content: center;
    transition: gap var(--transition-increment) ease-in-out;
    grid-row-gap: var(--gap-l);
    grid-column-gap: var(--list-gap);

    @include for-mobile {
      grid-row-gap: var(--gap-s);
      grid-template-columns: 1fr;
    }
  }

  .group-header {
    grid-column: 1 / -1;

    &[data-align="start"] {
      justify-self: stretch;
    }
  }

  .grid-list-empty-state {
    display: grid;
    justify-content: center;
    gap: var(--gap-m);

    padding: 0 var(--layout-distance-side);
  }
</style>
