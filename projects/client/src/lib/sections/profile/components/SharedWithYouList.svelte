<script lang="ts">
  import SectionList from "$lib/components/lists/section-list/SectionList.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { useShareTitles } from "$lib/features/social-hub/useShareTitles";
  import CtaItem from "$lib/sections/lists/components/cta/CtaItem.svelte";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import ShareTitleItem from "./ShareTitleItem.svelte";

  const { titles, isLoading } = useShareTitles();
</script>

<div class="trakt-shared-with-you-list">
  <SectionList
    id={{ scope: "social-hub-list", key: "titles" }}
    items={$titles}
    title={m.list_title_shared_with_you()}
    --height-list="var(--height-poster-list)"
    drilldown={{
      href: UrlBuilder.social.titles(),
      label: m.link_label_open_social_hub(),
      source: { id: "social-hub", type: "titles" },
    }}
  >
    {#snippet empty()}
      {#if !$isLoading}
        <CtaItem cta={{ type: "shared-with-you" }} variant="placeholder" />
      {/if}
    {/snippet}

    {#snippet item(title)}
      <ShareTitleItem {title} />
    {/snippet}
  </SectionList>
</div>

<style>
  .trakt-shared-with-you-list {
    padding-block-start: var(--gap-xs);
  }
</style>
