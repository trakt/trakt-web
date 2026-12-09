<script lang="ts">
  import FadeInDrawer from "$lib/components/drawer/FadeInDrawer.svelte";
  import LoadingIndicator from "$lib/components/icons/LoadingIndicator.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import type { MediaSocialQueryTarget } from "$lib/requests/queries/media/mediaSocialQuery.ts";
  import PersonList from "$lib/sections/components/person-row/PersonList.svelte";
  import { fromRune } from "$lib/utils/store/fromRune.svelte.ts";
  import WatchingNowSocialSection from "$lib/sections/watching-now/WatchingNowSocialSection.svelte";
  import { useSocialActivities } from "../_internal/useSocialActivities.ts";
  import { hasSharers } from "../recommended-by/hasSharers.ts";
  import { useRecommendedBy } from "../recommended-by/useRecommendedBy.ts";
  import SharerOverflowRow from "./_internal/SharerOverflowRow.svelte";
  import SocialActivityRow from "./_internal/SocialActivityRow.svelte";
  import { toSocialDrawerRows } from "./_internal/toSocialDrawerRows.ts";
  import SummaryHeaderSubline from "../header-kit/SummaryHeaderSubline.svelte";
  import { toSocialSubline } from "./toSocialSubline.ts";

  type SocialDrawerHostProps = {
    target: MediaSocialQueryTarget;
    title: string;
    onClose: () => void;
    elevated?: boolean;
  };

  const {
    target,
    title,
    onClose,
    elevated = false,
  }: SocialDrawerHostProps = $props();

  const target$ = fromRune(() => target);
  const { entries: socialEntries, isLoading } = useSocialActivities(target$, {
    mode: "all",
  });

  const { recommendedBy } = useRecommendedBy(target$);

  const isShared = $derived(hasSharers($recommendedBy));
  const hasEntries = $derived($socialEntries.length > 0);
  const subline = $derived(toSocialSubline($socialEntries));
  const rows = $derived(
    toSocialDrawerRows({
      entries: $socialEntries,
      recommendedBy: $recommendedBy,
    }),
  );
</script>

<FadeInDrawer
  {onClose}
  {elevated}
  title={m.list_title_social_activity()}
  metaInfo={title}
  size="auto"
>
  <RenderFor audience="authenticated">
    <div class="trakt-social-activity-drawer">
      <!-- The Social column's own line, then the same people in the same
           order: who is watching now, then what friends did, led by
           whoever shared the title with you. -->
      {#if hasEntries}
        <div class="social-activity-subline">
          <SummaryHeaderSubline lead={subline.lead} rest={subline.rest} />
        </div>
      {/if}

      <WatchingNowSocialSection {target} />

      {#if $isLoading && !hasEntries && !isShared}
        <LoadingIndicator size="large" />
      {/if}

      {#if !$isLoading && !hasEntries && !isShared}
        <p class="social-activity-placeholder">
          {m.text_social_activities_placeholder()}
        </p>
      {/if}

      {#if hasEntries || isShared}
        <div class="trakt-social-activity-section">
          <PersonList>
            {#each rows.shared as row (row.key)}
              <SocialActivityRow {row} />
            {/each}

            {#if rows.otherSharers > 0}
              <SharerOverflowRow count={rows.otherSharers} />
            {/if}

            {#each rows.rest as row (row.key)}
              <SocialActivityRow {row} />
            {/each}
          </PersonList>
        </div>
      {/if}
    </div>
  </RenderFor>
</FadeInDrawer>

<style>
  .trakt-social-activity-drawer {
    display: flex;
    flex-direction: column;
    gap: var(--gap-m);
  }

  .social-activity-placeholder {
    color: var(--color-text-secondary);
    padding-block: var(--gap-s);
  }

  .social-activity-subline {
    padding-inline: var(--ni-12);
  }

  .trakt-social-activity-section {
    display: flex;
    flex-direction: column;
    gap: var(--gap-xs);
  }
</style>
