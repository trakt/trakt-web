<script lang="ts">
  import ListHeader from "$lib/components/lists/ListHeader.svelte";
  import SectionList from "$lib/components/lists/section-list/SectionList.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import type { MediaType } from "$lib/requests/models/MediaType";
  import ListSummaryRow from "$lib/sections/lists/components/list-summary/ListSummaryRow.svelte";
  import { MAX_LISTS, MAX_STACKED_LISTS } from "./_internal/constants.ts";
  import { useListSummary } from "./useListSummary.ts";

  const {
    slug,
    type,
    title,
    drilldownLink,
  }: { slug: string; type: MediaType; title: string; drilldownLink: string } =
    $props();

  // Due to slow performance, we fetch the lists here instead of useMovie/useShow
  const { isLoading, list } = $derived(useListSummary({ slug, type }));

  const lists = $derived($list.slice(0, MAX_LISTS));
  const stackedLists = $derived(lists.slice(0, MAX_STACKED_LISTS));

  const scope = $derived(`popular-lists-${type}`);
</script>

{#snippet header()}
  <ListHeader
    title={m.list_title_popular_lists()}
    drilldown={{
      href: drilldownLink,
      label: m.button_text_view_all(),
      source: { id: "popular-lists" },
    }}
  />
{/snippet}

{#snippet stack()}
  <section class="trakt-popular-lists-stack">
    {@render header()}

    <div class="stack-rows" role="list">
      {#each stackedLists as list (list.id)}
        <ListSummaryRow {list} source="popular-lists" />
      {/each}
    </div>
  </section>
{/snippet}

<RenderFor audience="all" device={["desktop"]}>
  <SectionList
    id={{
      scope,
      key: slug,
    }}
    items={lists}
    title={m.list_title_popular_lists()}
    drilldown={{
      href: drilldownLink,
      label: m.button_text_view_all(),
      source: { id: "popular-lists" },
    }}
    --height-list="var(--height-list-row-list)"
  >
    {#snippet item(list)}
      <ListSummaryRow {list} source="popular-lists" />
    {/snippet}

    {#snippet empty()}
      {#if !$isLoading}
        <p>{m.list_placeholder_popular_lists({ title })}</p>
      {/if}
    {/snippet}
  </SectionList>
</RenderFor>

<RenderFor audience="all" device={["mobile", "tablet-sm", "tablet-lg"]}>
  {#if stackedLists.length > 0}
    {@render stack()}
  {:else if !$isLoading}
    <section class="trakt-popular-lists-stack">
      {@render header()}
      <p class="stack-empty">{m.list_placeholder_popular_lists({ title })}</p>
    </section>
  {/if}
</RenderFor>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-popular-lists-stack {
    display: flex;
    flex-direction: column;
    gap: var(--list-header-gap);
  }

  /* Rows fill their column: one on phone, a 2x2 grid on tablet. */
  .stack-rows {
    --width-list-card: 100%;

    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--list-gap);

    padding-inline: var(--layout-distance-side);

    @include for-tablet-lg {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    /* The row's link sizes to its content; here every row spans its cell. */
    :global(.trakt-list-row-item .trakt-link) {
      flex: 1;
      min-width: 0;
    }
  }

  .stack-empty {
    padding-inline: var(--layout-distance-side);
    text-align: center;
  }
</style>
