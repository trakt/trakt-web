<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent";
  import { useTrack } from "$lib/features/analytics/useTrack";
  import type { PersonSummary } from "$lib/requests/models/PersonSummary";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import PeopleSubtitle from "./PeopleSubtitle.svelte";

  const {
    people,
    source,
  }: { people: ReadonlyArray<PersonSummary>; source?: string } = $props();

  const { track } = useTrack(AnalyticsEvent.SummaryDrilldown);

  const first = $derived(people.at(0));
</script>

{#if first}
  <Link
    href={UrlBuilder.people(first.slug)}
    onclick={() => source && track({ source, type: "person" })}
  >
    <PeopleSubtitle {people} />
  </Link>
{/if}
