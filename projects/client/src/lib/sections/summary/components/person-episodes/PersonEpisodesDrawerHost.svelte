<script lang="ts">
  import FadeInDrawer from "$lib/components/drawer/FadeInDrawer.svelte";
  import LoadingIndicator from "$lib/components/icons/LoadingIndicator.svelte";
  import GridList from "$lib/components/lists/grid-list/GridList.svelte";
  import TextTag from "$lib/components/tags/TextTag.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import EpisodeItem from "$lib/sections/lists/components/EpisodeItem.svelte";
  import type { CreditedEpisode } from "$lib/requests/models/CreditedEpisode.ts";
  import { toTranslatedJob } from "$lib/utils/formatting/string/toTranslatedJob";
  import { isUpcoming } from "$lib/utils/media/isUpcoming.ts";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import { onMount } from "svelte";
  import type { PersonEpisodesTarget } from "./PersonEpisodesTarget.ts";
  import { usePersonShowEpisodes } from "./usePersonShowEpisodes.ts";

  const {
    target,
    onClose,
  }: { target: PersonEpisodesTarget; onClose: () => void } = $props();

  const { show, episodes, isLoading } = usePersonShowEpisodes(
    fromRune(() => target),
  );

  const { track } = useTrack(AnalyticsEvent.PersonEpisodes);
  onMount(() => track());

  const toRole = ({ characters, jobs }: CreditedEpisode) =>
    characters.length > 0
      ? m.text_credited_as_character({ character: characters.join(", ") })
      : jobs.map((job) => toTranslatedJob(job)).join(", ");

  const metaInfo = $derived(
    $isLoading
      ? undefined
      : m.tag_text_number_of_episodes({ count: $episodes.length }),
  );
</script>

<FadeInDrawer
  {onClose}
  title={$show?.title ?? m.text_credited_episodes()}
  {metaInfo}
  size="large"
>
  <div class="trakt-person-episodes">
    {#if $isLoading || !$show}
      <LoadingIndicator size="large" />
    {:else}
      {@const media = $show}
      <GridList
        id={`person-episodes-${target.slug}-${target.showSlug}`}
        items={$episodes}
        --width-item="var(--width-summary-card)"
      >
        {#snippet item(credit)}
          {@const role = toRole(credit)}
          {#snippet roleTag()}
            <TextTag>
              <p class="secondary ellipsis">{role}</p>
            </TextTag>
          {/snippet}
          <EpisodeItem
            episode={credit.episode}
            {media}
            variant={isUpcoming(credit.episode) ? "upcoming" : "default"}
            context="show"
            style="minimal"
            source="person-episodes"
            tag={role ? roleTag : undefined}
          />
        {/snippet}
      </GridList>
    {/if}
  </div>
</FadeInDrawer>

<style lang="scss">
  .trakt-person-episodes {
    padding-bottom: var(--ni-8);

    :global(.trakt-list-item-container) {
      padding-inline: 0;
    }

    :global(.trakt-list-items) {
      grid-template-columns: 1fr;
      grid-row-gap: var(--gap-s);
    }

    :global(.trakt-summary-card-minimal) {
      --poster-aspect-ratio: 1.778;
    }
  }
</style>
