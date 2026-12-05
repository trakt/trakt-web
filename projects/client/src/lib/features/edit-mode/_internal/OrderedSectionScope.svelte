<script lang="ts">
  import { setContext, type Snippet } from "svelte";
  import {
    ORDERED_SECTION_CONTEXT_KEY,
    type OrderedSectionContext,
  } from "./OrderedSectionContext.ts";

  const { id, children }: { id: string; children: Snippet } = $props();

  setContext<OrderedSectionContext>(ORDERED_SECTION_CONTEXT_KEY, () => id);
</script>

{@render children()}
