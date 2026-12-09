<script lang="ts">
  import DrawerSearchInput from "$lib/components/drawer/DrawerSearchInput.svelte";
  import ListLabel from "$lib/components/lists/ListLabel.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import CreditMemberItem from "$lib/sections/lists/components/CreditMemberItem.svelte";
  import DrawerCreditListSkeleton from "$lib/sections/summary/components/_internal/DrawerCreditListSkeleton.svelte";
  import CreditGroupHeader from "$lib/sections/summary/components/CreditGroupHeader.svelte";
  import CreditsToggler from "$lib/sections/summary/components/CreditsToggler.svelte";
  import { toActiveCreditsType } from "$lib/sections/summary/components/toActiveCreditsType.ts";
  import { toCreditGroups } from "$lib/sections/summary/components/toCreditGroups.ts";
  import { useCastFace } from "$lib/sections/lists/stores/useCastFace.ts";
  import { toCreditMemberKey } from "$lib/sections/summary/components/toCreditMemberKey.ts";
  import { toVisibleCreditGroups } from "$lib/sections/summary/components/toVisibleCreditGroups.ts";
  import type { CreditGroup } from "$lib/sections/summary/models/CreditGroup.ts";
  import type { CreditsType } from "$lib/sections/summary/models/CreditsType.ts";
  import type { DrawerPeopleSectionProps } from "./DrawerPeopleSectionProps.ts";

  const { crew, type, isLoading = false }: DrawerPeopleSectionProps = $props();

  const { face } = useCastFace();

  let searchTerm = $state("");
  let creditsType = $state<CreditsType>("main");

  const normalizedSearchTerm = $derived(searchTerm.trim().toLocaleLowerCase());
  const isSearching = $derived(normalizedSearchTerm.length > 0);

  const creditGroups = $derived(toCreditGroups({ crew, type, face: $face }));
  const activeCreditsType = $derived(
    toActiveCreditsType({ groups: creditGroups, creditsType }),
  );

  const visibleCreditGroups = $derived(
    toVisibleCreditGroups({
      groups: creditGroups,
      searchTerm: normalizedSearchTerm,
      creditsType: activeCreditsType,
    }),
  );

  const toGroupHeaderId = (group: CreditGroup) =>
    `drawer-people-${type}-${group.id}-header`;
</script>

<section class="trakt-drawer-people-section">
  <div class="people-header">
    <ListLabel title={m.drawer_title_people()} />

    <!-- The pills keep their row while loading and searching, so the search
         field never moves under the cursor. -->
    <div
      class="people-pills"
      class:is-loading={isLoading}
      class:is-hidden={isSearching}
      inert={isSearching}
    >
      {#if !isLoading}
        <CreditsToggler
          groups={creditGroups}
          value={activeCreditsType}
          onChange={(value) => (creditsType = value)}
          showCount
        />
      {/if}
    </div>
  </div>

  <DrawerSearchInput
    bind:value={searchTerm}
    label={m.input_label_search_credit_members()}
    placeholder={m.input_placeholder_search_credit_members()}
    variant="glass"
  />

  {#if isLoading}
    <DrawerCreditListSkeleton />
  {:else if visibleCreditGroups.length > 0}
    <div class="people-groups">
      {#each visibleCreditGroups as group (group.id)}
        <section class="people-group">
          <!-- The pill already names the group; a heading only earns its place
               when a search pulls people from several groups into one list. -->
          {#if isSearching}
            <CreditGroupHeader
              id={toGroupHeaderId(group)}
              label={group.pillLabel}
              count={group.members.length}
            />
          {/if}

          <div
            class="people-list"
            role="list"
            aria-labelledby={isSearching ? toGroupHeaderId(group) : undefined}
            aria-label={isSearching ? undefined : group.pillLabel}
          >
            {#each group.members as member (toCreditMemberKey(member))}
              <CreditMemberItem {member} {type} variant="row" />
            {/each}
          </div>
        </section>
      {/each}
    </div>
  {:else}
    <p class="people-empty secondary">
      {isSearching
        ? m.list_placeholder_no_filter_results()
        : m.list_placeholder_empty()}
    </p>
  {/if}
</section>

<style lang="scss">
  .trakt-drawer-people-section {
    display: flex;
    flex-direction: column;
    gap: var(--gap-s);
  }

  /* The pills take the full width under the label: translated group names
     run long, and a shared line would fit in some locales and not others. */
  .people-header {
    display: flex;
    flex-direction: column;
    gap: var(--gap-s);
  }

  .people-pills {
    transition: opacity var(--transition-increment) ease-out;

    &.is-loading {
      min-height: var(--ni-44);
    }

    &.is-hidden {
      opacity: 0;
    }
  }

  .people-groups {
    display: flex;
    flex-direction: column;
    gap: var(--gap-m);
  }

  .people-group,
  .people-list {
    display: flex;
    flex-direction: column;
  }

  .people-group {
    gap: var(--gap-xxs);
  }

  .people-empty {
    min-height: var(--ni-60);
    display: flex;
    align-items: center;
  }
</style>
