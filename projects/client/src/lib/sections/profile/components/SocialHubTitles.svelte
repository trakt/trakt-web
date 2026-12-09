<script lang="ts">
  import type { Snippet } from "svelte";
  import SectionList from "$lib/components/lists/section-list/SectionList.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { useShareTitles } from "$lib/features/social-hub/useShareTitles";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import ShareTitleItem from "./ShareTitleItem.svelte";

  const { actions }: { actions: Snippet } = $props();

  const { titles, isLoading } = useShareTitles();
</script>

<SectionList
  id={{ scope: "social-hub-list", key: "titles" }}
  items={$titles}
  title={m.list_title_social_hub()}
  --height-list="var(--height-poster-list)"
  drilldown={{
    href: UrlBuilder.social.titles(),
    label: m.link_label_open_social_hub(),
    source: { id: "social-hub", type: "titles" },
  }}
  {actions}
>
  {#snippet empty()}
    {#if !$isLoading}
      {m.text_share_titles_empty_received_title()}
    {/if}
  {/snippet}

  {#snippet item(title)}
    <ShareTitleItem {title} />
  {/snippet}
</SectionList>
