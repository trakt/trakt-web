<script lang="ts">
  import SectionList from "$lib/components/lists/section-list/SectionList.svelte";
  import Toggler from "$lib/components/toggles/Toggler.svelte";
  import { useToggler } from "$lib/components/toggles/useToggler.ts";
  import type { DiscoverMode } from "$lib/features/filters/models/DiscoverMode.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { MediaListSummary } from "$lib/requests/models/MediaListSummary.ts";
  import ListSummaryItem from "../components/list-summary/ListSummaryItem.svelte";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import CollectionsForYouMatches from "./CollectionsForYouMatches.svelte";
  import type { CollectionsForYouResult } from "./CollectionsForYouResult.ts";
  import type { ExploreListsOption } from "./ExploreListsOption.ts";
  import { isSafeList } from "./isSafeList.ts";
  import { pickExploreListsOption } from "./pickExploreListsOption.ts";
  import ProminentListsSource from "./ProminentListsSource.svelte";
  import { prominentListParams } from "./prominentListParams.ts";
  import { reasonFor } from "./reasonFor.ts";

  const MAX_COLLECTIONS = 10;
  const PROMINENT_FETCH_LIMIT = 30;
  const PROMINENT_MAX_SHOWN = 15;

  const { mode, slug }: { mode: DiscoverMode; slug: string } = $props();

  let result = $state<CollectionsForYouResult>({
    matches: [],
    isSettled: false,
  });
  const matches = $derived(result.matches);

  const { options: allOptions } = useToggler("exploreLists");

  let chosen = $state<ExploreListsOption | null>(null);
  const prominent = $state<Record<string, ReadonlyArray<MediaListSummary>>>({});

  const isReady = $derived(chosen !== null || result.isSettled);

  const hasMatches = $derived(matches.length > 0);
  const option = $derived(pickExploreListsOption({ chosen, hasMatches }));
  const options = $derived(
    hasMatches ? allOptions : allOptions.filter((o) => o.value !== "for-you"),
  );

  const entries = $derived(
    (option === "for-you"
      ? matches
      : (prominent[option] ?? [])
          .filter(isSafeList)
          .slice(0, PROMINENT_MAX_SHOWN)
          .map((list) => ({ list, titles: [] }))
    ).map((entry) => ({ ...entry, key: `${option}-${entry.list.id}` })),
  );

  const drilldown = $derived({
    href: UrlBuilder.lists.explore(slug, option),
    label: m.button_label_view_all_lists(),
    source: { id: "explore-lists", type: option },
    mode: "always" as const,
  });

  const source = $derived(
    option === "for-you" ? "collections-for-you" : `collections-for-you:${option}`,
  );
</script>

<CollectionsForYouMatches
  {mode}
  limit={MAX_COLLECTIONS}
  onResult={(next) => (result = next)}
/>

{#if isReady && option !== "for-you"}
  {#key option}
    <ProminentListsSource
      {...prominentListParams[option]}
      limit={PROMINENT_FETCH_LIMIT}
      onLists={(lists) => (prominent[option] = lists)}
    />
  {/key}
{/if}

{#snippet listActions()}
  <Toggler
    value={option}
    onChange={(value) => (chosen = value)}
    {options}
    variant="selected-icon"
    style="minimal"
    --segmented-select-scroll-inset="var(--list-actions-inset)"
    --segmented-select-scroll-fade="var(--list-actions-inset)"
    ariaLabel={m.list_title_explore_lists()}
  />
{/snippet}

{#if isReady}
  <SectionList
    id={{ scope: "collections-for-you", key: mode }}
    items={entries}
    title={m.list_title_explore_lists()}
    {drilldown}
    {listActions}
    --list-actions-height="var(--segmented-select-minimal-segment-height)"
    --height-list="calc(var(--height-lists-list) + var(--ni-24))"
  >
    {#snippet item(match)}
      <div class="trakt-collection-match">
        <ListSummaryItem list={match.list} {source} />
        {#if match.titles.length > 0}
          <p class="small secondary ellipsis">{reasonFor(match.titles)}</p>
        {/if}
      </div>
    {/snippet}
  </SectionList>
{/if}

<style>
  .trakt-collection-match {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xs);
    flex-shrink: 0;

    width: min(var(--width-list-card), 85vw);

    p {
      padding-inline: var(--ni-4);
    }
  }
</style>
