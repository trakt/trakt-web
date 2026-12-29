<script lang="ts">
  import Drawer from "$lib/components/drawer/Drawer.svelte";
  import DrawerSearchInput from "$lib/components/drawer/DrawerSearchInput.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { ExtendedMediaType } from "$lib/requests/models/ExtendedMediaType.ts";
  import type { ExtendedMediaStoreProps } from "$lib/models/MediaStoreProps.ts";
  import type { MediaCrew } from "$lib/requests/models/MediaCrew.ts";
  import CreditMemberItem from "$lib/sections/lists/components/CreditMemberItem.svelte";
  import { toCreditMemberKey } from "../toCreditMemberKey.ts";
  import CreditGroupHeader from "$lib/sections/summary/components/CreditGroupHeader.svelte";
  import CreditsToggler from "$lib/sections/summary/components/CreditsToggler.svelte";
  import { fade } from "svelte/transition";
  import DrawerCreditListSkeleton from "$lib/sections/summary/components/_internal/DrawerCreditListSkeleton.svelte";
  import { useCreditSearch } from "../_internal/useCreditSearch.svelte.ts";

  const {
    onClose,
    crew,
    type,
    spoiler,
    isLoading = false,
  }: {
    crew: MediaCrew;
    type: ExtendedMediaType;
    spoiler?: ExtendedMediaStoreProps;
    onClose: () => void;
    isLoading?: boolean;
  } = $props();

  let isOpen = $state(false);
  const search = useCreditSearch(() => ({ crew, type }));

  const toCreditGroupHeaderId = (group: { id: string }) =>
    `cast-list-${type}-${search.isSearching ? "search" : search.activeType}-${group.id}-header`;
</script>

<Drawer
  {onClose}
  onOpened={() => (isOpen = true)}
  title={m.drawer_title_people()}
  size="large"
  headerVariant="overlay"
>
  {#if isOpen}
    <div class="cast-drawer-content" transition:fade={{ duration: 150 }}>
      <DrawerSearchInput
        bind:value={search.searchTerm}
        label={m.input_label_search_credit_members()}
        placeholder={m.input_placeholder_search_credit_members()}
      />

      {#if isLoading}
        <DrawerCreditListSkeleton />
      {:else if search.visibleGroups.length > 0}
        <div
          id={`cast-list-${type}-${search.isSearching ? "search" : search.activeType}`}
          class="credit-list"
        >
          {#each search.visibleGroups as group (group.id)}
            <section class="credit-list-group">
              <CreditGroupHeader
                id={toCreditGroupHeaderId(group)}
                label={group.label}
                count={group.members.length}
              />

              <div
                class="credit-list-group-items"
                role="list"
                aria-labelledby={toCreditGroupHeaderId(group)}
              >
                {#each group.members as item (toCreditMemberKey(item))}
                  <CreditMemberItem member={item} {type} {spoiler} />
                {/each}
              </div>
            </section>
          {/each}
        </div>
      {:else}
        <p class="credit-list-empty">{m.list_placeholder_empty()}</p>
      {/if}
    </div>
  {/if}

  {#snippet badge()}
    {#if !search.isSearching && !isLoading}
      <CreditsToggler
        groups={search.groups}
        value={search.activeType}
        onChange={search.setType}
      />
    {/if}
  {/snippet}
</Drawer>

<style lang="scss">
  .cast-drawer-content {
    display: flex;
    flex-direction: column;
    gap: var(--gap-m);

    .credit-list,
    .credit-list-group,
    .credit-list-group-items {
      display: flex;
      flex-direction: column;
    }

    .credit-list {
      gap: var(--gap-m);
    }

    .credit-list-group {
      gap: var(--gap-xs);
    }

    .credit-list-group-items {
      gap: var(--gap-s);
    }

    .credit-list-empty {
      color: var(--color-text-secondary);
    }
  }
</style>
