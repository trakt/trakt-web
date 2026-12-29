<script lang="ts">
  import DrawerSearchInput from "$lib/components/drawer/DrawerSearchInput.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { ExtendedMediaType } from "$lib/requests/models/ExtendedMediaType.ts";
  import type { ExtendedMediaStoreProps } from "$lib/models/MediaStoreProps.ts";
  import type { MediaCrew } from "$lib/requests/models/MediaCrew.ts";
  import CreditMemberItem from "$lib/sections/lists/components/CreditMemberItem.svelte";
  import { toCreditMemberKey } from "../toCreditMemberKey.ts";
  import CreditGroupHeader from "$lib/sections/summary/components/CreditGroupHeader.svelte";
  import CreditsToggler from "$lib/sections/summary/components/CreditsToggler.svelte";
  import DrawerCreditListSkeleton from "./DrawerCreditListSkeleton.svelte";
  import DrawerTabTitle from "./DrawerTabTitle.svelte";
  import { useCreditSearch } from "./useCreditSearch.svelte.ts";

  const {
    crew,
    type,
    spoiler,
    isLoading = false,
  }: {
    crew: MediaCrew;
    type: ExtendedMediaType;
    spoiler?: ExtendedMediaStoreProps;
    isLoading?: boolean;
  } = $props();

  const search = useCreditSearch(() => ({ crew, type }));
</script>

<div class="drawer-cast-section">
  <DrawerTabTitle title={m.drawer_title_people()}>
    {#snippet actions()}
      {#if !search.isSearching && !isLoading}
        <CreditsToggler
          groups={search.groups}
          value={search.activeType}
          onChange={search.setType}
        />
      {/if}
    {/snippet}
  </DrawerTabTitle>

  <DrawerSearchInput
    bind:value={search.searchTerm}
    label={m.input_label_search_credit_members()}
    placeholder={m.input_placeholder_search_credit_members()}
  />

  {#if isLoading}
    <DrawerCreditListSkeleton />
  {:else if search.visibleGroups.length > 0}
    <div
      id={`drawer-cast-list-${type}-${search.isSearching ? "search" : search.activeType}`}
      class="credit-groups"
    >
      {#each search.visibleGroups as group (group.id)}
        <section class="credit-group">
          <CreditGroupHeader
            id={`drawer-credit-${type}-${group.id}-header`}
            label={group.label}
            count={group.members.length}
          />
          <div
            class="credit-list"
            role="list"
            aria-labelledby={`drawer-credit-${type}-${group.id}-header`}
          >
            {#each group.members as item (toCreditMemberKey(item))}
              <CreditMemberItem member={item} {type} {spoiler} />
            {/each}
          </div>
        </section>
      {/each}
    </div>
  {:else}
    <p class="credit-list-empty">
      {search.isSearching
        ? m.list_placeholder_no_filter_results()
        : m.list_placeholder_empty()}
    </p>
  {/if}
</div>

<style lang="scss">
  .drawer-cast-section {
    display: flex;
    flex-direction: column;
    gap: var(--gap-m);
  }

  .credit-groups {
    display: flex;
    flex-direction: column;
    gap: var(--gap-m);
  }

  .credit-group {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xs);
  }

  .credit-list {
    display: flex;
    flex-direction: column;
    gap: var(--gap-s);
  }

  .credit-list-empty {
    color: var(--color-text-secondary);
  }
</style>
