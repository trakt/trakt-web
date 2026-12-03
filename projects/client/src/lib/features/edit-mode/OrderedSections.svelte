<script lang="ts">
  import { BehaviorSubject } from "rxjs";
  import { onDestroy, onMount, untrack, type Snippet } from "svelte";
  import { getEditModeContext } from "./_internal/getEditModeContext.ts";
  import OrderedSectionScope from "./_internal/OrderedSectionScope.svelte";

  const {
    page,
    sections,
  }: {
    /** Storage key for this page's saved order. */
    page: string;
    /** Sections in their default order, keyed by a stable id. */
    sections: Readonly<Record<string, Snippet>>;
  } = $props();

  const context = getEditModeContext();
  const params = untrack(() => ({ page, defaults: Object.keys(sections) }));

  const order =
    context?.sectionOrder.orderFor(params) ??
    new BehaviorSubject(params.defaults);

  // The saved order lives in localStorage, so it is applied after hydration
  // to keep the server markup in the default order.
  onMount(() => context?.sectionOrder.activate(params));
  onDestroy(() => context?.sectionOrder.deactivate(params.page));
</script>

{#each $order as id (id)}
  {@const section = sections[id]}
  {#if section}
    <OrderedSectionScope {id}>
      {@render section()}
    </OrderedSectionScope>
  {/if}
{/each}
