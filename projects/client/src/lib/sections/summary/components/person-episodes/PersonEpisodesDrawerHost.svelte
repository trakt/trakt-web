<script lang="ts">
  import FadeInDrawer from "$lib/components/drawer/FadeInDrawer.svelte";
  import LoadingIndicator from "$lib/components/icons/LoadingIndicator.svelte";
  import GridList from "$lib/components/lists/grid-list/GridList.svelte";
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent.ts";
  import { useTrack } from "$lib/features/analytics/useTrack.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import ListMetaInfo from "$lib/sections/components/ListMetaInfo.svelte";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import { onMount } from "svelte";
  import CreditedEpisodeItem from "./CreditedEpisodeItem.svelte";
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
</script>

{#snippet metaInfo()}
  {#if $isLoading}
    <p class="bold">
      <Skeleton width="var(--ni-56)" height="1lh" />
    </p>
  {:else}
    <ListMetaInfo
      text={m.tag_text_number_of_episodes({ count: $episodes.length })}
    />
  {/if}
{/snippet}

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
        id={`person-episodes-${target.slug}-${target.showSlug}-${target.position}`}
        items={$episodes}
        --width-item="var(--width-summary-card)"
      >
        {#snippet item(credit)}
          <CreditedEpisodeItem {credit} show={media} />
        {/snippet}
      </GridList>
    {/if}
  </div>
</FadeInDrawer>

<style lang="scss">
  .trakt-person-episodes {
    padding-block: var(--border-thickness-xs) var(--ni-8);

    :global(.trakt-list-item-container) {
      padding-inline: 0;
    }

    :global(.trakt-grid-list-container) {
      overflow-x: visible;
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
