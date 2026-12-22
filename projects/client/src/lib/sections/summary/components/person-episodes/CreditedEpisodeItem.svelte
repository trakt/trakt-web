<script lang="ts">
  import TextTag from "$lib/components/tags/TextTag.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import { useEpisodeSpoilerImage } from "$lib/features/spoilers/useEpisodeSpoilerImage.ts";
  import type { CreditedEpisode } from "$lib/requests/models/CreditedEpisode.ts";
  import type { ShowEntry } from "$lib/requests/models/ShowEntry.ts";
  import EpisodeItem from "$lib/sections/lists/components/EpisodeItem.svelte";
  import { toTranslatedJob } from "$lib/utils/formatting/string/toTranslatedJob";
  import { isUpcoming } from "$lib/utils/media/isUpcoming.ts";

  const { credit, show }: { credit: CreditedEpisode; show: ShowEntry } =
    $props();

  const variant = $derived(isUpcoming(credit.episode) ? "upcoming" : "default");
  const coverUrl = $derived(
    useEpisodeSpoilerImage({ episode: credit.episode, show, variant }),
  );

  const role = $derived(
    credit.characters.length > 0
      ? m.text_credited_as_character({
          character: credit.characters.join(", "),
        })
      : Object.values(credit.jobs)
          .flat()
          .map((job) => toTranslatedJob(job))
          .join(", "),
  );
</script>

{#snippet roleTag()}
  <TextTag>
    <p class="secondary ellipsis">{role}</p>
  </TextTag>
{/snippet}

<EpisodeItem
  episode={credit.episode}
  media={show}
  {variant}
  context="show"
  style="minimal"
  source="person-episodes"
  coverUrl={$coverUrl}
  tag={role ? roleTag : undefined}
/>
