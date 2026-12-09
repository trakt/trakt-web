<script lang="ts">
  import SingleSelect from "$lib/components/select/SingleSelect.svelte";
  import StageDrawer from "$lib/components/drawer/StageDrawer.svelte";
  import ListLabel from "$lib/components/lists/ListLabel.svelte";
  import { useToggler } from "$lib/components/toggles/useToggler";
  import * as m from "$lib/features/i18n/messages.ts";
  import SpoilerSwitch from "$lib/features/spoilers/components/SpoilerSwitch.svelte";
  import UpsellCta from "$lib/features/upsell/UpsellCta.svelte";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import type { MediaEntry } from "$lib/requests/models/MediaEntry";
  import type { TriviaCategory } from "$lib/requests/models/MediaTrivia";
  import { useIsRevampedSummaryHeader } from "../media/header/useIsRevampedSummaryHeader.ts";
  import TriviaBand from "./_internal/TriviaBand.svelte";
  import TriviaCard from "./_internal/TriviaCard.svelte";
  import { toTriviaGroups } from "./_internal/toTriviaGroups.ts";
  import { useTrivia } from "./useTrivia";
  import { useIsStageSheet } from "$lib/components/drawer/useIsStageSheet.ts";

  const { media, onClose }: { media: MediaEntry; onClose: () => void } =
    $props();

  /* Behind the revamped headers, each fact is a band in their language. */
  const isRevampedHeader = useIsRevampedSummaryHeader();
  const isStageSheet = useIsStageSheet();
  let activeCategory = $state<TriviaCategory | "all">("all");

  const { current: triviaType, set } = useToggler("trivia");

  /* Spoilers on shows only the spoiler facts; the category menu stays in
     place, dimmed, rather than vanishing under it. */
  const isSpoilers = $derived($triviaType.value === "spoilers");

  const { list, hasSpoilers, categories } = $derived(
    useTrivia({
      slug: media.slug,
      type: media.type,
      variant: $triviaType.value,
    }),
  );

  const effectiveCategory = $derived(
    activeCategory !== "all" && !$categories.includes(activeCategory)
      ? ("all" as const)
      : activeCategory,
  );

  const filteredList = $derived(
    effectiveCategory === "all" || isSpoilers
      ? $list
      : $list.filter((trivia) => trivia.category === effectiveCategory),
  );

  const triviaGroups = $derived(toTriviaGroups(filteredList));

  /* One category picked: the menu already names it, so the list does not. */
  const isSingleCategory = $derived(effectiveCategory !== "all" && !isSpoilers);

  const categoryOptions = $derived([
    { value: "all", label: m.option_text_trivia_category_all() },
    ...$categories
      .map((category) => ({
        value: category,
        label: categoryLabel(category),
      }))
      .sort((a, b) => a.label.localeCompare(b.label)),
  ]);

  function categoryLabel(category: TriviaCategory): string {
    switch (category) {
      case "bts":
        return m.option_text_trivia_category_bts();
      case "cast_n_crew":
        return m.option_text_trivia_category_cast_n_crew();
      case "story_n_themes":
        return m.option_text_trivia_category_story_n_themes();
      case "impact_n_legacy":
        return m.option_text_trivia_category_impact_n_legacy();
      case "real_world_connections":
        return m.option_text_trivia_category_real_world_connections();
    }
  }
</script>

<!-- Beside the close button, where the review composer keeps the same switch. -->
{#snippet actions()}
  {#if $hasSpoilers}
    <SpoilerSwitch
      isChecked={isSpoilers}
      label={m.button_label_trivia_spoilers()}
      onclick={() => set(isSpoilers ? "no-spoilers" : "spoilers")}
    />
  {/if}
{/snippet}

{#snippet categoryMenu()}
  {#if $categories.length > 1}
    <SingleSelect
      options={categoryOptions}
      value={effectiveCategory === "all" ? null : effectiveCategory}
      placeholder={m.option_text_trivia_category_all()}
      autoWidth
      variant="pill"
      disabled={isSpoilers}
      onChange={(value) => (activeCategory = value as TriviaCategory | "all")}
    />
  {/if}
{/snippet}

{#snippet stageCategoryMenu()}
  <RenderFor audience="vip">
    {@render categoryMenu()}
  </RenderFor>
{/snippet}

<StageDrawer
  {onClose}
  badge={$isStageSheet ? stageCategoryMenu : undefined}
  title={m.list_title_trivia()}
  variant="vip"
  size="auto"
  count={$list.length}
  {actions}
  fadeIn
  hero={{ src: media.cover.url.medium, alt: media.title }}
  heading={media.title}
>
      <RenderFor audience="vip">
        {#if !$isStageSheet}
          <div class="trivia-filters">
            {@render categoryMenu()}
          </div>
        {/if}

        {#if $isRevampedHeader}
          <!-- Each category named once, above its facts, when the menu
               shows them all. -->
          <div class="trivia-drawer-groups">
            {#each triviaGroups as group (group.category)}
              {@const label = categoryLabel(group.category)}
              <section class="trivia-group" aria-label={label}>
                {#if !isSingleCategory}
                  <ListLabel title={label} />
                {/if}
                <div class="trivia-group-facts">
                  {#each group.facts as trivia (trivia.key)}
                    <TriviaBand {trivia} {media} />
                  {/each}
                </div>
              </section>
            {/each}
          </div>
        {:else}
          <div class="trivia-drawer-list">
            {#each filteredList as trivia (trivia.key)}
              <TriviaCard {trivia} {media} />
            {/each}
          </div>
        {/if}
      </RenderFor>

      <RenderFor audience="free">
        <UpsellCta source="trivia">
          {m.vip_feature_description_trivia()}
        </UpsellCta>
      </RenderFor>
</StageDrawer>

<style lang="scss">
  .trivia-filters {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--gap-xs);

    padding-block-end: var(--ni-16);
  }

  .trivia-drawer-list {
    display: flex;
    flex-direction: column;
    gap: var(--ni-20);

    padding-block-end: var(--gap-s);
  }

  /* A hairline between categories; facts inside one are set apart by space. */
  .trivia-drawer-groups {
    display: flex;
    flex-direction: column;
    gap: var(--ni-24);

    padding-block-end: var(--gap-s);
  }

  .trivia-group {
    display: flex;
    flex-direction: column;
    gap: var(--ni-12);

    & + & {
      padding-top: var(--ni-24);
      border-top: var(--ni-1) solid var(--color-hairline);
    }
  }

  .trivia-group-facts {
    display: flex;
    flex-direction: column;
    gap: var(--ni-16);
  }

  @container stage-sheet (min-width: 40rem) {
    .trivia-group-facts,
    .trivia-drawer-list {
      display: block;
      columns: 2;
      column-gap: var(--gap-xl);

      > :global(*) {
        break-inside: avoid;
        margin-block-end: var(--ni-16);
      }
    }
  }
</style>
