<script lang="ts">
  import { navigating, page } from "$app/state";
  import { onDestroy, untrack, type Snippet } from "svelte";
  import { getSnapshotFilters } from "./_internal/getSnapshotFilters.ts";
  import { resolveSnapshotFilters } from "./_internal/resolveSnapshotFilters.ts";
  import {
    acquireFilterScope,
    getPreviousFilterScope,
    releaseFilterScope,
  } from "./filterScopeStore.ts";
  import type { FilterScope } from "./models/FilterScope.ts";

  const {
    filterScope = "local",
    children,
  }: { filterScope?: FilterScope; children: Snippet } = $props();

  // Snapshot captured once at mount; later URL filter edits stay local and do
  // not mutate the scope (that is what keeps outbound links on the snapshot).
  const toCarriedFilters = () =>
    getPreviousFilterScope() ??
    getSnapshotFilters(
      navigating.from?.url.searchParams ?? new URLSearchParams(),
    );

  const toScopeValue = () => {
    if (filterScope === "global") return null;

    return resolveSnapshotFilters({
      url: page.url,
      isHistoryNavigation: navigating.type === "popstate",
      takeSnapshot:
        filterScope === "isolated" ? toCarriedFilters : getSnapshotFilters,
    });
  };

  const scope = untrack(() => acquireFilterScope(toScopeValue()));

  onDestroy(() => releaseFilterScope(scope));
</script>

{@render children()}
