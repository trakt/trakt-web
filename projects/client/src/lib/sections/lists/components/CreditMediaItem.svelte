<script lang="ts">
  import AirDateTag from "$lib/components/media/tags/AirDateTag.svelte";
  import DurationTag from "$lib/components/media/tags/DurationTag.svelte";
  import EpisodeCountTag from "$lib/components/media/tags/EpisodeCountTag.svelte";
  import { TagIntlProvider } from "$lib/components/media/tags/TagIntlProvider";
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag";
  import { useFeatureFlag } from "$lib/features/feature-flag/useFeatureFlag";
  import * as m from "$lib/features/i18n/messages";
  import SpoilerBlur from "$lib/features/spoilers/components/SpoilerBlur.svelte";
  import { useMediaSpoiler } from "$lib/features/spoilers/useMediaSpoiler.ts";
  import type { MediaCredit } from "$lib/requests/models/MediaCredits";
  import { toTranslatedJob } from "$lib/utils/formatting/string/toTranslatedJob";
  import DefaultMediaItem from "./DefaultMediaItem.svelte";

  const {
    mediaCredit,
    source,
    mode,
    style = "cover",
    lead,
  }: {
    mediaCredit: MediaCredit;
    source: string;
    mode?: "standalone" | "mixed";
    style?: "summary" | "cover";
    /* What the card says first: the role, or the title with the role under it. */
    lead?: "role" | "title";
  } = $props();

  const { isEnabled } = useFeatureFlag();
  const isSeeAll3 = isEnabled(FeatureFlag.SeeAll3);
  const resolvedLead = $derived(lead ?? ($isSeeAll3 ? "title" : "role"));
  const isTitleLed = $derived(style === "cover" && resolvedLead === "title");

  const toCharacter = (character?: string) => {
    return character || m.translated_value_status_unknown();
  };

  const toJob = (job?: string) => {
    if (!job) return m.translated_value_status_unknown();

    return toTranslatedJob(job);
  };

  const media = $derived(mediaCredit.media);
  const { isSpoilerHidden } = $derived(
    useMediaSpoiler({ media, type: media.type }),
  );

  const role = $derived(
    mediaCredit.type === "cast"
      ? toCharacter(mediaCredit.character)
      : toJob(mediaCredit.job),
  );
</script>

{#snippet roleLine()}
  <p class="ellipsis">{[role, media.year].filter(Boolean).join(" · ")}</p>
{/snippet}

{#snippet tag()}
  <AirDateTag i18n={TagIntlProvider} airDate={media.airDate} year={media.year} />

  {#if media.type === "show" && mediaCredit.episodeCount}
    <SpoilerBlur {isSpoilerHidden}>
      <EpisodeCountTag
        i18n={TagIntlProvider}
        count={mediaCredit.episodeCount}
      />
    </SpoilerBlur>
  {/if}

  {#if media.type === "movie"}
    {#if media.airDate < new Date()}
      <DurationTag i18n={TagIntlProvider} runtime={media.runtime} />
    {/if}
  {/if}
{/snippet}

<DefaultMediaItem
  type={media.type}
  {media}
  {source}
  variant="credit"
  {mode}
  {style}
  tag={style === "cover" ? (isTitleLed ? roleLine : tag) : undefined}
  role={isTitleLed ? media.title : role}
/>
