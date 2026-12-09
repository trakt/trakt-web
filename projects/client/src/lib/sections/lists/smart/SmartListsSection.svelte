<script lang="ts">
  import SectionList from "$lib/components/lists/section-list/SectionList.svelte";
  import Toggler from "$lib/components/toggles/Toggler.svelte";
  import { useToggler } from "$lib/components/toggles/useToggler.ts";
  import type { DiscoverMode } from "$lib/features/filters/models/DiscoverMode.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { SmartListTemplate } from "$lib/requests/models/SmartListTemplate.ts";
  import type { SmartList } from "$lib/requests/queries/users/smartListQuery.ts";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import CtaItem from "../components/cta/CtaItem.svelte";
  import CreateListMenu from "../user/_internal/CreateListMenu.svelte";
  import type { SmartListsOption } from "./models/SmartListsOption.ts";
  import { pickSmartListsOption } from "./pickSmartListsOption.ts";
  import SmartListSummaryItem from "./SmartListSummaryItem.svelte";
  import SmartListTemplateCard from "./templates/_internal/SmartListTemplateCard.svelte";
  import { useSmartListTemplates } from "./templates/useSmartListTemplates.ts";
  import { useSmartLists } from "./useSmartLists.ts";

  type Entry =
    | { key: string; kind: "list"; list: SmartList }
    | { key: string; kind: "template"; template: SmartListTemplate };

  const { mode }: { mode: DiscoverMode } = $props();

  const { options } = useToggler("smartLists");

  const { list: lists, isLoading: areListsLoading } = $derived(
    useSmartLists({ mode }),
  );
  const { templates, isLoading: areTemplatesLoading } = useSmartListTemplates(
    fromRune(() => mode),
  );

  let chosen = $state<SmartListsOption | null>(null);

  const option = $derived(
    pickSmartListsOption({ chosen, hasLists: $lists.length > 0 }),
  );

  const isSettled = $derived(chosen !== null || !$areListsLoading);

  const entries: Entry[] = $derived.by(() => {
    if (!isSettled) return [];

    return option === "yours"
      ? $lists.map((list) => ({ key: list.key, kind: "list", list }))
      : $templates.map((template) => ({
          key: template.id,
          kind: "template",
          template,
        }));
  });

  const isLoading = $derived(
    option === "yours" ? $areListsLoading : $areTemplatesLoading,
  );

  const drilldown = {
    href: UrlBuilder.lists.smart.all(),
    label: m.button_label_view_all_lists(),
    source: { id: "smart-lists" },
    mode: "always" as const,
  };
</script>

{#snippet listActions()}
  <Toggler
    value={option}
    onChange={(value) => (chosen = value)}
    {options}
    variant="selected-icon"
    style="minimal"
    --segmented-select-scroll-inset="var(--list-actions-inset)"
    --segmented-select-scroll-fade="var(--list-actions-inset)"
    ariaLabel={m.list_title_smart_lists()}
  />
{/snippet}

{#snippet actions()}
  <CreateListMenu />
{/snippet}

<div class="trakt-smart-lists-section">
  <SectionList
    id={{ scope: "smart-lists-section" }}
    items={entries}
    title={m.list_title_smart_lists()}
    drilldown={option === "yours" ? drilldown : undefined}
    {actions}
    listActions={isSettled ? listActions : undefined}
    --list-actions-height="var(--segmented-select-minimal-segment-height)"
    --height-list={option === "official"
      ? "calc(var(--ni-204) + var(--layout-scrollbar-width) + var(--layout-footer-less-padding))"
      : "var(--height-lists-list)"}
    --height-override-list={entries.length === 0
      ? "var(--height-poster-list-sm)"
      : undefined}
  >
    {#snippet item(entry)}
      {#if entry.kind === "list"}
        <SmartListSummaryItem list={entry.list} />
      {:else}
        <SmartListTemplateCard template={entry.template} />
      {/if}
    {/snippet}

    {#snippet empty()}
      {#if !isLoading && option === "yours"}
        <CtaItem cta={{ type: "smart-list" }} variant="placeholder" />
      {/if}
    {/snippet}
  </SectionList>
</div>

<style>
  .trakt-smart-lists-section {
    --height-smart-list-template-card: var(--ni-204);

    display: contents;
  }
</style>
