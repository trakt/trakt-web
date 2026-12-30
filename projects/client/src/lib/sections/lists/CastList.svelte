<script lang="ts">
  import SectionList from "$lib/components/lists/section-list/SectionList.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { ExtendedMediaStoreProps } from "$lib/models/MediaStoreProps.ts";
  import type { ExtendedMediaType } from "$lib/requests/models/ExtendedMediaType";
  import type { CastMember, MediaCrew } from "$lib/requests/models/MediaCrew";
  import { SummaryDrawers } from "$lib/sections/summary/SummaryDrawers.ts";
  import { summaryDrawerNavigation } from "$lib/sections/summary/summaryDrawerNavigation.ts";
  import PersonCreditItem from "./components/PersonCreditItem.svelte";
  import { toCastCredits } from "./toCastCredits.ts";
  import { toCrewCredits } from "./toCrewCredits.ts";

  type CastListProps = {
    cast: CastMember[];
    /** Shown in place of the cast when the title has no actors. */
    crew: MediaCrew;
    slug: string;
    type: ExtendedMediaType;
    spoiler?: ExtendedMediaStoreProps;
  };

  const { cast, crew, slug, type, spoiler }: CastListProps = $props();

  const hasCast = $derived(cast.length > 0);
  const credits = $derived(hasCast ? toCastCredits(cast) : toCrewCredits(crew));

  const { buildDrawerLink } = summaryDrawerNavigation();
  const castDrawerLink = $derived(buildDrawerLink(SummaryDrawers.Cast));
</script>

{#if credits.length > 0}
  <SectionList
    id={{
      scope: `cast-list-${type}`,
      key: slug,
    }}
    items={credits}
    title={hasCast ? m.list_title_actors() : m.drawer_meta_info_crew()}
    drilldown={{
      ...castDrawerLink,
      source: { id: "social" },
      label: m.button_text_view_all(),
    }}
    --height-list="var(--height-person-list)"
  >
    {#snippet item(credit)}
      <PersonCreditItem {credit} {type} {spoiler} />
    {/snippet}
  </SectionList>
{/if}
