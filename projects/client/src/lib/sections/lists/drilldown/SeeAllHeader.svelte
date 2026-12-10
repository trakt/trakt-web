<script lang="ts">
  import ListHeader from "$lib/components/lists/ListHeader.svelte";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import DiscoverPills from "$lib/sections/discover/DiscoverPills.svelte";
  import FilterButton from "$lib/sections/navbar/components/filter/FilterButton.svelte";
  import { useNavbarState } from "$lib/sections/navbar/useNavbarState";

  const { label }: { label?: string } = $props();

  const { state: navbarState, set } = useNavbarState();

  const variant = $derived(label ? "row" : "bar");

  const header = $derived($navbarState.header);
  const isVisible = $derived($navbarState.mode === "full" && Boolean(header?.title));
  const hasPills = $derived($navbarState.contentToggle === "discover");
  const hasFilters = $derived(
    hasPills || Boolean(header?.titleActions || header?.actions),
  );

  $effect(() => {
    if (!isVisible) return;

    set({ pageHeader: variant });

    return () => set({ pageHeader: null });
  });
</script>

{#snippet filters()}
  {@render header?.titleActions?.()}
  {@render header?.actions?.()}
  {#if hasPills}
    <DiscoverPills counts={$navbarState.contentCounts} />
  {/if}
{/snippet}

{#snippet actions()}
  <div class="trakt-see-all-header-actions">
    <RenderFor audience="authenticated">
      {@render $navbarState.headerActions?.()}
      {#if $navbarState.showFilters}
        <FilterButton
          isDisabled={!$navbarState.hasFilters}
          smartListTarget={$navbarState.smartListTarget}
        />
      {/if}
    </RenderFor>
  </div>
{/snippet}

{#if isVisible && header && variant === "row"}
  <ListHeader
    title={label ?? header.title}
    filters={hasFilters ? filters : undefined}
    filtersFit="row"
    {actions}
  />
{/if}

<style>
  .trakt-see-all-header-actions {
    display: flex;
    align-items: center;
    gap: var(--gap-xs);
  }
</style>
