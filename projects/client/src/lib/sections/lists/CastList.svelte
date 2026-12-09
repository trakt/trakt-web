<script lang="ts">
  import SectionList from "$lib/components/lists/section-list/SectionList.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { ExtendedMediaStoreProps } from "$lib/models/MediaStoreProps.ts";
  import type { ExtendedMediaType } from "$lib/requests/models/ExtendedMediaType";
  import type { CastMember } from "$lib/requests/models/MediaCrew";
  import { SummaryDrawers } from "$lib/sections/summary/SummaryDrawers.ts";
  import { usePersonAwardWins } from "$lib/sections/summary/components/awards/usePersonAwardWins.ts";
  import { summaryDrawerNavigation } from "$lib/sections/summary/summaryDrawerNavigation.ts";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import CastFaceToggle from "./components/CastFaceToggle.svelte";
  import CastMemberItem from "./components/CastMemberItem.svelte";
  import { stageCastRipple } from "./stageCastRipple.ts";
  import { useHasCharacterRenders } from "./stores/useHasCharacterRenders.ts";
  import { withoutPortrait } from "./withoutPortrait.ts";

  type CastListProps = {
    title: string;
    cast: CastMember[];
    slug: string;
    type: ExtendedMediaType;
    spoiler?: ExtendedMediaStoreProps;
  };

  const { title, cast, slug, type, spoiler }: CastListProps = $props();

  const { buildDrawerLink } = summaryDrawerNavigation();
  const castDrawerLink = $derived(buildDrawerLink(SummaryDrawers.Cast));

  /* Winners wear their award on the headshot; episodes have no awards. */
  const awardWins = usePersonAwardWins(
    fromRune(() => (type === "episode" ? null : { type, slug })),
  );

  /* Titles without renders keep the real photos and lose the toggle. */
  const hasRenders = useHasCharacterRenders(fromRune(() => cast));
  const castFaces = $derived(
    $hasRenders === false ? cast.map(withoutPortrait) : cast,
  );

  let flipDelays = $state<ReadonlyMap<string, number>>(new Map());

  const stageRipple = (button: HTMLElement) => {
    flipDelays = stageCastRipple(button.closest("section"));
  };
</script>

{#snippet faceToggle()}
  <CastFaceToggle onswap={stageRipple} />
{/snippet}

<SectionList
  id={{
    scope: `cast-list-${type}`,
    key: slug,
  }}
  items={castFaces}
  {title}
  actions={$hasRenders ? faceToggle : undefined}
  drilldown={{
    ...castDrawerLink,
    source: { id: "social" },
    label: m.button_text_view_all(),
  }}
  --height-list="var(--height-person-list)"
>
  {#snippet item(castMember)}
    <CastMemberItem
      {castMember}
      {type}
      {spoiler}
      awardWin={$awardWins.get(castMember.key)}
      flipDelayMs={flipDelays.get(castMember.key)}
    />
  {/snippet}
</SectionList>
