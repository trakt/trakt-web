<script lang="ts">
  import StageDrawer from "$lib/components/drawer/StageDrawer.svelte";
  import type { StageSheetHero } from "$lib/components/drawer/_internal/StageSheetProps.ts";
  import { useIsStageSheet } from "$lib/components/drawer/useIsStageSheet.ts";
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
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import CastStageList from "./_internal/CastStageList.svelte";
  import CastFaceToggle from "$lib/sections/lists/components/CastFaceToggle.svelte";
  import { stageCastRipple } from "$lib/sections/lists/stageCastRipple.ts";
  import { useHasCharacterRenders } from "$lib/sections/lists/stores/useHasCharacterRenders.ts";
  import { withoutPortrait } from "$lib/sections/lists/withoutPortrait.ts";

  const {
    onClose,
    crew,
    type,
    spoiler,
    isLoading = false,
    hero,
  }: {
    crew: MediaCrew;
    type: ExtendedMediaType;
    spoiler?: ExtendedMediaStoreProps;
    onClose: () => void;
    isLoading?: boolean;
    hero?: StageSheetHero;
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

  const isStageSheet = useIsStageSheet();

  let isOpen = $state(false);
  let searchTerm = $state("");
  let creditsType = $state<CreditsType>("main");

  const normalizedSearchTerm = $derived(searchTerm.trim().toLocaleLowerCase());
  const isSearching = $derived(normalizedSearchTerm.length > 0);

  const creditGroups = $derived(
    toCreditGroups({ crew: faceCrew, type, face: $face }),
  );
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

  const castByKey = $derived(
    new Map(
      [...faceCrew.cast, ...faceCrew.guestStars].map((member) => [
        member.key,
        member,
      ]),
    ),
  );
  const showsFaceToggle = $derived(
    !isLoading &&
      $hasRenders === true &&
      (isSearching || activeCreditsType !== "crew"),
  );

  let flipDelays = $state<ReadonlyMap<string, number>>(new Map());

  const stageRipple = (button: HTMLElement) => {
    flipDelays = stageCastRipple(button.closest('[role="dialog"]'));
  };
</script>

{#snippet pinnedRow()}
  <div class="cast-stage-pinned">
    {#if !isSearching && !isLoading}
      <CreditsToggler
        groups={creditGroups}
        value={activeCreditsType}
        onChange={(value) => (creditsType = value)}
        showCount
      />
    {/if}

    <div class="cast-stage-tools">
      {#if showsFaceToggle}
        <CastFaceToggle onswap={stageRipple} />
      {/if}

      <div class="cast-stage-search">
        <DrawerSearchInput
          bind:value={searchTerm}
          variant="glass"
          label={m.input_label_search_credit_members()}
          placeholder={m.input_placeholder_search_credit_members()}
        />
      </div>
    </div>
  </div>
{/snippet}

{#snippet stageBody()}
  {#if isLoading}
    <DrawerCreditListSkeleton />
  {:else if visibleCreditGroups.length > 0}
    <CastStageList
      groups={visibleCreditGroups}
      {type}
      {spoiler}
      toHeaderId={toCreditGroupHeaderId}
      {castByKey}
      {flipDelays}
    />
  {:else}
    <p class="credit-list-empty" data-stage="true">
      {m.list_placeholder_empty()}
    </p>
  {/if}
{/snippet}

<StageDrawer
  {onClose}
  onOpened={() => (isOpen = true)}
  title={m.drawer_title_people()}
  size="tall"
  headerVariant="overlay"
  {hero}
  heading={hero?.alt}
  pinned={$isStageSheet ? pinnedRow : undefined}
  scrollResetKey={isSearching ? "search" : activeCreditsType}
>
  {#if isOpen && $isStageSheet}
    {@render stageBody()}
  {:else if isOpen}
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
</StageDrawer>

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

  .cast-stage-pinned {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--gap-m);
  }

  .cast-stage-tools {
    display: flex;
    flex: 0 1 auto;
    align-items: center;
    gap: var(--gap-xs);
    min-inline-size: 0;
    margin-inline-start: auto;
  }

  .cast-stage-search {
    flex: 0 1 var(--ni-320);
    min-inline-size: 0;
  }

  .credit-list-empty[data-stage="true"] {
    display: grid;
    place-items: center;
    min-block-size: var(--ni-240);
    margin: 0;
    color: var(--color-text-secondary);
  }
</style>
