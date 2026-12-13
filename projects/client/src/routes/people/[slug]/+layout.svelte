<script lang="ts">
  import { page } from "$app/state";
  import PersonEpisodesDrawerHost from "$lib/sections/summary/components/person-episodes/PersonEpisodesDrawerHost.svelte";
  import { SummaryDrawers } from "$lib/sections/summary/SummaryDrawers.ts";
  import { summaryDrawerNavigation } from "$lib/sections/summary/summaryDrawerNavigation.ts";
  import type { LayoutProps } from "./$types";

  const { children, params }: LayoutProps = $props();

  // Every person page lists show credits, so the episodes drawer lives here once.
  const { drawer, sourceShow, close } = $derived(
    summaryDrawerNavigation(page.url.searchParams),
  );
</script>

{@render children()}

{#if drawer === SummaryDrawers.PersonEpisodes && sourceShow}
  <PersonEpisodesDrawerHost
    target={{ slug: params.slug, showSlug: sourceShow }}
    onClose={close}
  />
{/if}
