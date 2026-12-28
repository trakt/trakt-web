<script lang="ts">
  import type { PersonSummary } from "$lib/requests/models/PersonSummary";
  import DefaultMediaItem from "../../components/DefaultMediaItem.svelte";
  import type { MediaCardProps } from "../../components/models/MediaCardProps";
  import type { AnticipatedRecommendedEntry } from "../useAnticipatedRecommendedList";

  const {
    type,
    media,
    style,
    mode,
    people,
  }: MediaCardProps<AnticipatedRecommendedEntry> & {
    people: PersonSummary[];
  } = $props();

  const names = $derived(people.map(({ name }) => name));
  const label = $derived(
    names.length > 1 ? `${names.at(0)} +${names.length - 1}` : names.at(0),
  );
</script>

{#snippet lengthTag()}
  <p class="followed-people-names tag ellipsis" title={names.join(", ")}>
    {label}
  </p>
{/snippet}

<DefaultMediaItem
  {type}
  {media}
  {style}
  {mode}
  source="followed-people-titles"
  {lengthTag}
/>

<style>
  :global(.trakt-tag-bar):has(.followed-people-names) {
    min-width: 0;

    > :global(:not(.followed-people-names)) {
      flex-shrink: 0;
    }
  }

  .followed-people-names {
    min-width: 0;
  }
</style>
