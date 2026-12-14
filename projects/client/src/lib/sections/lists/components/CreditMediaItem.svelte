<script lang="ts">
  import DropdownItem from "$lib/components/dropdown/DropdownItem.svelte";
  import BulletListIcon from "$lib/components/icons/BulletListIcon.svelte";
  import EpisodeCountTag from "$lib/components/media/tags/EpisodeCountTag.svelte";
  import { TagIntlProvider } from "$lib/components/media/tags/TagIntlProvider";
  import * as m from "$lib/features/i18n/messages";
  import SpoilerBlur from "$lib/features/spoilers/components/SpoilerBlur.svelte";
  import { useMediaSpoiler } from "$lib/features/spoilers/useMediaSpoiler.ts";
  import type { MediaCredit } from "$lib/requests/models/MediaCredits";
  import { summaryDrawerNavigation } from "$lib/sections/summary/summaryDrawerNavigation.ts";
  import { toTranslatedJob } from "$lib/utils/formatting/string/toTranslatedJob";
  import DefaultMediaItem from "./DefaultMediaItem.svelte";
  import DefaultMediaPopupActions from "./DefaultMediaPopupActions.svelte";

  const {
    mediaCredit,
    source,
    mode,
    style = "cover",
  }: {
    mediaCredit: MediaCredit;
    source: string;
    mode?: "standalone" | "mixed";
    style?: "summary" | "cover";
  } = $props();

  const toCharacter = (character?: string) => {
    return character || m.translated_value_status_unknown();
  };

  const toJob = (job?: string) => {
    if (!job) return m.translated_value_status_unknown();

    return toTranslatedJob(job);
  };

  const { buildPersonEpisodesDrawerLink } = summaryDrawerNavigation();

  const media = $derived(mediaCredit.media);
  const episodesLink = $derived(
    buildPersonEpisodesDrawerLink({
      showSlug: media.slug,
      position: mediaCredit.position,
    }),
  );
  const hasEpisodes = $derived(
    media.type === "show" && Boolean(mediaCredit.episodeCount),
  );
  const { isSpoilerHidden } = $derived(
    useMediaSpoiler({ media, type: media.type }),
  );
</script>

{#snippet episodeCountTag()}
  {#if mediaCredit.episodeCount}
    <SpoilerBlur {isSpoilerHidden}>
      <EpisodeCountTag
        i18n={TagIntlProvider}
        count={mediaCredit.episodeCount}
      />
    </SpoilerBlur>
  {/if}
{/snippet}

{#snippet popupActions()}
  <DefaultMediaPopupActions {media} {source} />
  <DropdownItem
    href={episodesLink.href}
    noscroll={episodesLink.noscroll}
    replacestate={episodesLink.replacestate}
  >
    {m.text_credited_episodes()}
    {#snippet icon()}
      <BulletListIcon />
    {/snippet}
  </DropdownItem>
{/snippet}

<DefaultMediaItem
  type={media.type}
  {media}
  {source}
  variant="credit"
  {mode}
  {style}
  lengthTag={media.type === "show" ? episodeCountTag : undefined}
  popupActions={hasEpisodes ? popupActions : undefined}
  role={mediaCredit.type === "cast"
    ? toCharacter(mediaCredit.character)
    : toJob(mediaCredit.job)}
/>
