<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { useUser } from "$lib/features/auth/stores/useUser.ts";
  import { prefersReducedMotion } from "$lib/utils/devices/prefersReducedMotion.ts";
  import { delay } from "$lib/utils/timing/delay.ts";
  import { time } from "$lib/utils/timing/time.ts";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder.ts";
  import { filter, firstValueFrom, skip, timeout } from "rxjs";
  import { onMount, untrack } from "svelte";
  import type { SeasonFinishStageProps } from "./SeasonFinishStageProps.ts";
  import type { SeasonPrompt } from "./models/SeasonPrompt.ts";
  import { isSteppingSeason } from "./isSteppingSeason.ts";
  import { seasonPrompt } from "./seasonPrompt.ts";
  import { seasonStepUp } from "./seasonStepUp.ts";

  const HISTORY_TIMEOUT = time.seconds(3);
  const TICK_DELAY = 260;
  const STEP_DELAY = 260;

  const {
    showId,
    currentSeason,
    loadedSeason,
    children,
  }: SeasonFinishStageProps = $props();

  const { history } = useUser();

  let root = $state<HTMLElement>();
  let steppingTo = $state<number | null>(null);

  const isWatched = ({ show, season }: SeasonPrompt) =>
    firstValueFrom(
      history.pipe(
        filter(
          ($history) =>
            ($history?.shows.get(show.id)?.playsPerSeason.get(season.number) ??
              0) >= season.episodes.count,
        ),
        timeout(HISTORY_TIMEOUT),
      ),
    ).catch(() => null);

  const canStepUp = ({ show, season, nextSeason, isQuiet }: SeasonPrompt) =>
    show.id === showId &&
    nextSeason !== null &&
    !isQuiet &&
    season.number === currentSeason &&
    page.route.id === "/shows/[slug]" &&
    !page.url.searchParams.has("view");

  const step = async (prompt: SeasonPrompt) => {
    await isWatched(prompt);
    await delay(prefersReducedMotion() ? 0 : TICK_DELAY);
    if (!root) return;

    seasonStepUp.tick(root);

    if (prompt.nextSeason && canStepUp(prompt)) {
      await delay(prefersReducedMotion() ? 0 : STEP_DELAY);
      if (!root) return;

      if (!canStepUp(prompt)) return;

      await seasonStepUp.leave(root);
      if (!root) return;
      if (!canStepUp(prompt)) {
        seasonStepUp.enter(root);
        return;
      }

      steppingTo = prompt.nextSeason.number;
      await goto(
        UrlBuilder.show(prompt.show.slug, { season: prompt.nextSeason.number }),
        { noScroll: true, keepFocus: true, replaceState: true },
      );
    }
  };

  $effect(() => {
    if (!root || steppingTo === null || loadedSeason !== steppingTo) return;

    const container = root;
    steppingTo = null;
    untrack(() => requestAnimationFrame(() => seasonStepUp.enter(container)));
  });

  onMount(() => {
    const subscription = seasonPrompt.pipe(skip(1)).subscribe((prompt) => {
      if (prompt?.show.id !== showId || prompt.isQuiet) return;

      isSteppingSeason.next(true);
      step(prompt).finally(() => isSteppingSeason.next(false));
    });

    return () => {
      subscription.unsubscribe();
      isSteppingSeason.next(false);
    };
  });
</script>

<div class="trakt-season-finish-stage" bind:this={root}>
  {@render children()}
</div>

<style>
  .trakt-season-finish-stage {
    display: contents;
  }
</style>
