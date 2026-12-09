<script lang="ts">
  import * as m from "$lib/features/i18n/messages";
  import type { YirDetail } from "$lib/requests/models/YirDetail";
  import type { YirPersonaResult } from "$lib/requests/models/YirPersonaResult";
  import { useQuery } from "$lib/features/query/useQuery";
  import { userProfileQuery } from "$lib/requests/queries/users/userProfileQuery";
  import { map, of } from "rxjs";
  import { untrack } from "svelte";
  import { toPersonaCardData } from "./cards/toPersonaCardData";
  import { useYirSeenHistory } from "./editorial/useYirSeenHistory";
  import { compareYirCrew } from "./extended/compareYirCrew";
  import { deriveYirMilestoneProgress } from "./extended/deriveYirMilestoneProgress";
  import { deriveYirMilestones } from "./extended/deriveYirMilestones";
  import { placeYirVsVips } from "./extended/placeYirVsVips";
  import { toYirCrewPerson } from "./extended/toYirCrewPerson";
  import { toYirVipValues } from "./extended/toYirVipValues";
  import { useYirComingBack } from "./extended/useYirComingBack";
  import { useYirCrew } from "./extended/useYirCrew";
  import { useYirEra } from "./extended/useYirEra";
  import { useYirFastestFinish } from "./extended/useYirFastestFinish";
  import { useYirPreviousYear } from "./extended/useYirPreviousYear";
  import { useYirTitles } from "./extended/useYirTitles";
  import { useYirUnfinished } from "./extended/useYirUnfinished";
  import { YIR_CREW_2026 } from "./extended/yirCrew2026";
  import { yirMilestoneRef } from "./extended/yirMilestoneRef";
  import { yirPlaysOfYear } from "./extended/yirPlaysOfYear";
  import { YIR_VIP_BENCHMARKS_SAMPLE } from "./extended/yirVipBenchmarksSample";
  import { buildYirScenes } from "./scenes/buildYirScenes";
  import YirAwardsScene from "./scenes/YirAwardsScene.svelte";
  import YirBusiestScene from "./scenes/YirBusiestScene.svelte";
  import YirChapterBreak from "./scenes/YirChapterBreak.svelte";
  import YirComingBackScene from "./scenes/YirComingBackScene.svelte";
  import YirCompaniesScene from "./scenes/YirCompaniesScene.svelte";
  import YirCountriesScene from "./scenes/YirCountriesScene.svelte";
  import YirCreditsScene from "./scenes/YirCreditsScene.svelte";
  import YirEraScene from "./scenes/YirEraScene.svelte";
  import YirFinishLinesScene from "./scenes/YirFinishLinesScene.svelte";
  import YirGenresScene from "./scenes/YirGenresScene.svelte";
  import YirGuessScene from "./scenes/YirGuessScene.svelte";
  import YirHotTakesScene from "./scenes/YirHotTakesScene.svelte";
  import YirMilestonesScene from "./scenes/YirMilestonesScene.svelte";
  import YirOneCardScene from "./scenes/YirOneCardScene.svelte";
  import YirPlayScene from "./scenes/YirPlayScene.svelte";
  import YirPosterTrendsScene from "./scenes/YirPosterTrendsScene.svelte";
  import YirRatedScene from "./scenes/YirRatedScene.svelte";
  import YirStatsScene from "./scenes/YirStatsScene.svelte";
  import YirThanksScene from "./scenes/YirThanksScene.svelte";
  import YirTopScene from "./scenes/YirTopScene.svelte";
  import YirTrendsScene from "./scenes/YirTrendsScene.svelte";
  import YirVsCrewScene from "./scenes/YirVsCrewScene.svelte";
  import YirVsVipsScene from "./scenes/YirVsVipsScene.svelte";

  const {
    detail,
    slug,
    year,
    result,
  }: {
    detail: YirDetail;
    slug: string;
    year: number;
    result: YirPersonaResult | null;
  } = $props();

  // The data hooks bind to one profile and year at mount; Yir2026Scenes
  // keys this list on both, so another profile or year remounts it.
  const mount = untrack(() => ({ slug, year, detail }));
  const { history } = useYirSeenHistory(mount.slug);
  const { titles } = useYirTitles({
    detail: mount.detail,
    refs: history.pipe(
      map(($history) =>
        $history
          ? deriveYirMilestones({ history: $history, year: mount.year }).map(
              yirMilestoneRef,
            )
          : [],
      ),
    ),
  });
  const previousYear = useYirPreviousYear({
    slug: mount.slug,
    year: mount.year,
  });
  const { runs } = useYirFastestFinish({
    slug: mount.slug,
    year: mount.year,
    mostWatched: mount.detail.mostWatched.shows,
  });
  const { era } = useYirEra({ slug: mount.slug, year: mount.year });
  const { shows: unfinished } = useYirUnfinished({
    slug: mount.slug,
    year: mount.year,
  });
  const { shows: comingBack } = useYirComingBack({
    mostWatched: mount.detail.mostWatched.shows,
  });
  const { people: crewPeople } = useYirCrew({
    year: mount.year,
    crew: YIR_CREW_2026,
  });
  const profile = useQuery(of(userProfileQuery({ slug: mount.slug }))).pipe(
    map(($query) => $query.data),
  );

  const milestones = $derived(
    $history ? deriveYirMilestones({ history: $history, year }) : [],
  );
  const milestoneProgress = $derived(
    deriveYirMilestoneProgress({
      count: $history ? yirPlaysOfYear({ history: $history, year }).length : 0,
      year,
      now: new Date(),
    }),
  );
  const card = $derived(
    result
      ? toPersonaCardData({
          result,
          persona: result.persona,
          highlights: result.highlights,
        })
      : null,
  );

  const vsVips = $derived(
    placeYirVsVips({
      values: toYirVipValues({ detail, streak: result?.streak.longest ?? null }),
      benchmarks: YIR_VIP_BENCHMARKS_SAMPLE,
    }),
  );
  const crew = $derived.by(() => {
    const people = $crewPeople ?? [];
    if (people.length === 0) return null;

    return compareYirCrew({
      me: toYirCrewPerson({
        detail,
        name: $profile?.name.first || $profile?.username || slug,
        avatar: $profile?.avatar ?? null,
      }),
      crew: people,
    });
  });

  const scenes = $derived(
    buildYirScenes(detail, {
      year,
      hasMilestones: milestones.length > 0,
      hasFastestFinish: ($runs ?? []).length > 0,
      hasUnfinished: ($unfinished ?? []).length > 0,
      hasComingBack: ($comingBack ?? []).length > 0,
      hasCard: card !== null,
      era: $era ?? null,
      vsVips,
      crew,
    }),
  );

  // A chapter break opens a new part of the story; it takes no number.
  const numbered = $derived(
    scenes.map((scene, position) => ({
      scene,
      index: scenes
        .slice(0, position + 1)
        .filter(({ kind }) => kind !== "chapter").length,
    })),
  );
</script>

{#each numbered as { scene, index } (scene.id)}
  {#if scene.kind === "play"}
    <YirPlayScene
      id={scene.id}
      {index}
      item={scene.item}
      label={scene.moment === "first"
        ? m.yir_2024_first_play()
        : m.yir_2024_last_play()}
    />
  {:else if scene.kind === "stats"}
    <YirStatsScene
      id={scene.id}
      {index}
      type={scene.type}
      stats={scene.stats}
      {year}
      previous={$previousYear?.stats[scene.type] ?? null}
    />
  {:else if scene.kind === "top"}
    <YirTopScene id={scene.id} {index} type={scene.type} items={scene.items} />
  {:else if scene.kind === "companies"}
    <YirCompaniesScene id={scene.id} {index} type={scene.type} companies={scene.companies} />
  {:else if scene.kind === "genres"}
    <YirGenresScene id={scene.id} {index} type={scene.type} group={scene.group} />
  {:else if scene.kind === "rated"}
    <YirRatedScene id={scene.id} {index} type={scene.type} items={scene.items} />
  {:else if scene.kind === "countries"}
    <YirCountriesScene id={scene.id} {index} type={scene.type} group={scene.group} />
  {:else if scene.kind === "trends"}
    <YirTrendsScene id={scene.id} {index} type={scene.type} items={scene.items} {year} />
  {:else if scene.kind === "credits"}
    <YirCreditsScene id={scene.id} {index} {slug} {year} />
  {:else if scene.kind === "thanks"}
    <YirThanksScene
      id={scene.id}
      {index}
      shows={scene.shows}
      movies={scene.movies}
      {year}
    />
  {:else if scene.kind === "milestones"}
    <YirMilestonesScene
      id={scene.id}
      {index}
      {milestones}
      progress={milestoneProgress}
      titles={$titles ?? new Map()}
    />
  {:else if scene.kind === "guess"}
    <YirGuessScene id={scene.id} {index} guess={scene.guess} />
  {:else if scene.kind === "finish-lines"}
    <YirFinishLinesScene
      id={scene.id}
      {index}
      runs={$runs ?? []}
      shows={$unfinished ?? []}
    />
  {:else if scene.kind === "era"}
    <YirEraScene id={scene.id} {index} era={scene.era} />
  {:else if scene.kind === "hot-takes"}
    <YirHotTakesScene id={scene.id} {index} takes={scene.takes} />
  {:else if scene.kind === "chapter"}
    <YirChapterBreak id={scene.id} {year} />
  {:else if scene.kind === "awards"}
    <YirAwardsScene
      id={scene.id}
      {index}
      awards={scene.awards}
      history={$history}
      {year}
    />
  {:else if scene.kind === "poster-trends"}
    <YirPosterTrendsScene
      id={scene.id}
      {index}
      editorial={scene.editorial}
      history={$history}
    />
  {:else if scene.kind === "busiest"}
    <YirBusiestScene
      id={scene.id}
      {index}
      editorial={scene.editorial}
      history={$history}
    />
  {:else if scene.kind === "coming-back"}
    <YirComingBackScene id={scene.id} {index} shows={$comingBack ?? []} />
  {:else if scene.kind === "vs-vips"}
    <YirVsVipsScene id={scene.id} {index} vsVips={scene.vsVips} />
  {:else if scene.kind === "vs-crew"}
    <YirVsCrewScene id={scene.id} {index} crew={scene.crew} />
  {:else if scene.kind === "one-card" && card}
    <YirOneCardScene id={scene.id} {index} {card} />
  {/if}
{/each}
