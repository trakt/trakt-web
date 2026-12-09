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
  import { toActiveCreditsType } from "$lib/sections/summary/components/toActiveCreditsType.ts";
  import { toCreditGroups } from "$lib/sections/summary/components/toCreditGroups.ts";
  import { useCastFace } from "$lib/sections/lists/stores/useCastFace.ts";
  import { toVisibleCreditGroups } from "$lib/sections/summary/components/toVisibleCreditGroups.ts";
  import type { CreditsType } from "$lib/sections/summary/models/CreditsType.ts";
  import { fade } from "svelte/transition";
  import DrawerCreditListSkeleton from "$lib/sections/summary/components/_internal/DrawerCreditListSkeleton.svelte";
  import type { AwardsTarget } from "$lib/sections/summary/components/awards/models/AwardsTarget.ts";
  import { usePersonAwardWins } from "$lib/sections/summary/components/awards/usePersonAwardWins.ts";
  import { toAwardWinnerGroup } from "$lib/sections/summary/components/toAwardWinnerGroup.ts";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import CastFaceToggle from "$lib/sections/lists/components/CastFaceToggle.svelte";
  import { useHasCharacterRenders } from "$lib/sections/lists/stores/useHasCharacterRenders.ts";
  import { withoutPortrait } from "$lib/sections/lists/withoutPortrait.ts";

  const {
    onClose,
    crew,
    type,
    spoiler,
    isLoading = false,
    awardsTarget = null,
  }: {
    crew: MediaCrew;
    type: ExtendedMediaType;
    spoiler?: ExtendedMediaStoreProps;
    onClose: () => void;
    isLoading?: boolean;
    /** The title whose winners get marked, and listed when uncredited. */
    awardsTarget?: AwardsTarget | null;
  } = $props();

  const { face } = useCastFace();

  /* Titles without renders keep the real photos and lose the toggle. */
  const hasRenders = useHasCharacterRenders(
    fromRune(() => [...crew.cast, ...crew.guestStars]),
  );
  const faceCrew = $derived(
    $hasRenders === false
      ? {
          ...crew,
          cast: crew.cast.map(withoutPortrait),
          guestStars: crew.guestStars.map(withoutPortrait),
        }
      : crew,
  );

  const awardWins = usePersonAwardWins(fromRune(() => awardsTarget));

  let isOpen = $state(false);
  let searchTerm = $state("");
  let creditsType = $state<CreditsType>("main");

  const normalizedSearchTerm = $derived(searchTerm.trim().toLocaleLowerCase());
  const isSearching = $derived(normalizedSearchTerm.length > 0);

  const creditGroups = $derived.by(() => {
    const groups = toCreditGroups({ crew: faceCrew, type, face: $face });
    const winners = toAwardWinnerGroup({ groups, awardWins: $awardWins });
    return winners ? [...groups, winners] : groups;
  });
  const activeCreditsType = $derived(
    toActiveCreditsType({ groups: creditGroups, creditsType }),
  );

  const toCreditGroupHeaderId = (group: { id: string }) =>
    `cast-list-${type}-${isSearching ? "search" : activeCreditsType}-${group.id}-header`;

  const visibleCreditGroups = $derived(
    toVisibleCreditGroups({
      groups: creditGroups,
      searchTerm: normalizedSearchTerm,
      creditsType: activeCreditsType,
    }),
  );

  const showsFaceToggle = $derived(
    !isLoading &&
      $hasRenders === true &&
      (isSearching || activeCreditsType !== "crew"),
  );
</script>

<Drawer
  {onClose}
  onOpened={() => (isOpen = true)}
  title={m.drawer_title_people()}
  size="tall"
  headerVariant="overlay"
>
  {#if isOpen}
    <div class="cast-drawer-content" transition:fade={{ duration: 150 }}>
      {#if !isSearching && !isLoading}
        <div class="credits-filters">
          <CreditsToggler
            groups={creditGroups}
            value={activeCreditsType}
            onChange={(value) => (creditsType = value)}
          />

          {#if showsFaceToggle}
            <CastFaceToggle />
          {/if}
        </div>
      {/if}

      <DrawerSearchInput
        bind:value={searchTerm}
        label={m.input_label_search_credit_members()}
        placeholder={m.input_placeholder_search_credit_members()}
      />

      {#if isLoading}
        <DrawerCreditListSkeleton />
      {:else if visibleCreditGroups.length > 0}
        <div
          id={`cast-list-${type}-${isSearching ? "search" : activeCreditsType}`}
          class="credit-list"
        >
          {#each visibleCreditGroups as group (group.id)}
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
                  <CreditMemberItem
                    member={item}
                    {type}
                    {spoiler}
                    awardWin={$awardWins.get(item.key)}
                  />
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
</Drawer>

<style lang="scss">
  .cast-drawer-content {
    display: flex;
    flex-direction: column;
    gap: var(--gap-m);

    .credits-filters {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--gap-m);
    }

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
