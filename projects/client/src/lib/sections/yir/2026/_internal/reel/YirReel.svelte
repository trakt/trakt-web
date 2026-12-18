<script lang="ts">
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import { getLocale, languageTag } from "$lib/features/i18n";
  import * as m from "$lib/features/i18n/messages";
  import type { YirDetail } from "$lib/requests/models/YirDetail";
  import type { YirPersonaResult } from "$lib/requests/models/YirPersonaResult";
  import { toGroupedNumber } from "$lib/utils/formatting/number/toGroupedNumber";
  import { clamp } from "$lib/utils/number/clamp";
  import { onMount } from "svelte";
  import { collectYirImageUrls } from "./collectYirImageUrls";
  import { flipRotation } from "./flipRotation";
  import { monthIndexFor } from "./monthIndexFor";
  import { sceneProgress } from "./sceneProgress";
  import { PINNED_SHARE } from "./PINNED_SHARE";
  import { reelSceneStops } from "./reelSceneStops";
  import { reelStops } from "./reelStops";
  import { cardGlide } from "./cardGlide";
  import { cardRunnerTop } from "./cardRunnerTop";
  import { chapterFills } from "./chapterFills";
  import { nextReelStop } from "./nextReelStop";
  import { swipeTarget } from "./swipeTarget";
  import { isNewWheelGesture } from "./isNewWheelGesture";
  import { isPageInFlight } from "./isPageInFlight";
  import { time } from "$lib/utils/timing/time";
  import { shortcut, type ShortcutTrigger } from "@svelte-put/shortcut";
  import { warmImages } from "./warmImages";
  import { reelPosters } from "./reelPosters";
  import { reelTopTitle } from "./reelTopTitle";
  import { toPersonaCardData } from "../cards/toPersonaCardData";
  import { traitLabel } from "../persona/traitLabel";
  import { revealKicker } from "../persona/revealKicker";
  import { getYirVoice } from "../voice/getYirVoice";
  import { streakRange } from "../persona/streakRange";
  import { toHumanDateRange } from "$lib/utils/formatting/date/toHumanDateRange";
  import { toHumanDuration } from "$lib/utils/formatting/date/toHumanDuration";
  import MessageWithBold from "$lib/components/text/MessageWithBold.svelte";
  import YirHybridStamp from "../cards/YirHybridStamp.svelte";
  import YirReelCta from "./YirReelCta.svelte";
  import YirReelFlipCard from "./YirReelFlipCard.svelte";
  import YirReelMonths from "./YirReelMonths.svelte";
  import YirReelPosters from "./YirReelPosters.svelte";
  import YirReelRing from "./YirReelRing.svelte";

  const {
    result,
    detail,
    name,
    year,
    onopen,
    onclose,
  }: {
    result: YirPersonaResult;
    detail: YirDetail | null;
    name: string;
    year: number;
    onopen: () => void;
    onclose: () => void;
  } = $props();

  const voice = getYirVoice();

  const primary = $derived(
    toPersonaCardData({
      result,
      persona: result.persona,
      highlights: result.highlights,
      isMe: voice.isMe,
    }),
  );
  const runner = $derived(
    result.runnerUp
      ? toPersonaCardData({
          result,
          persona: result.runnerUp,
          highlights: result.runnerUpHighlights,
          isMe: voice.isMe,
        })
      : null,
  );

  const locale = getLocale();
  const streakDates = $derived(streakRange(result.streak));

  const hours = $derived(
    Math.round((detail?.stats.all.minutes.total ?? 0) / 60),
  );
  const top = $derived(reelTopTitle(detail));
  const posters = $derived(reelPosters(detail));
  const hasMonthly = $derived(result.persona !== "opening-act");

  const scenes = $derived([
    "title",
    "hours",
    "top",
    "streak",
    ...(hasMonthly ? ["monthly"] : []),
    "card",
  ]);

  let dialog = $state<HTMLDialogElement>();
  let scroller = $state<HTMLElement>();
  let stage = $state<HTMLElement>();
  let sceneElements = $state<HTMLElement[]>([]);
  let progress = $state<Record<string, number>>({});
  let total = $state(0);
  const isReducedMotion = useMedia(WellKnownMediaQuery.reducedMotion);
  const reduced = $derived($isReducedMotion);
  const isTouch = useMedia(WellKnownMediaQuery.touch);

  const at = (scene: string) => (reduced ? 1 : (progress[scene] ?? 0));
  const rarityCopy = $derived(
    m
      .yir_2026_rarity({ percent: result.rarity, persona: primary.name })
      .replace(
        new RegExp(`(%\\s?)?${result.rarity}(\\s?%)?`),
        (percent) => `<b>${percent}</b>`,
      ),
  );

  const monthIndex = $derived(
    monthIndexFor(at("monthly"), result.monthly.length),
  );

  const flip = $derived.by(() => {
    const cardProgress = at("card");
    const desktop = Math.min(1, (reduced ? 1 : total) / 0.9);

    return { mobile: cardProgress, desktop };
  });

  let live = $state({
    mobile: { front: false, back: false },
    desktop: { front: false, back: false },
  });

  const latchLive = () => {
    const backAt = runner ? 0.6 : 0.2;
    const next = {
      mobile: {
        front: live.mobile.front || flip.mobile > 0.2,
        back: live.mobile.back || flip.mobile > backAt,
      },
      desktop: {
        front: true,
        back: live.desktop.back || !runner || flip.desktop > 0.6,
      },
    };

    if (
      next.mobile.front !== live.mobile.front ||
      next.mobile.back !== live.mobile.back ||
      next.desktop.front !== live.desktop.front ||
      next.desktop.back !== live.desktop.back
    ) {
      live = next;
    }
  };

  const chapters: Record<string, () => string> = {
    title: () => String(year),
    hours: m.yir_2026_reel_hours,
    top: () =>
      voice.isMe
        ? m.yir_2026_reel_number_one()
        : m.yir_2026_reel_their_number_one(),
    streak: m.yir_2026_reel_streak,
    monthly: m.yir_2026_reel_month_by_month,
  };

  const isCtaVisible = $derived(reduced || at("card") > 0.55);
  const isSkipVisible = $derived(!isCtaVisible && at("hours") > 0);

  const kicker = (isRunnerFace: boolean) => {
    if (!runner) {
      return revealKicker({ confidence: result.confidence, voice });
    }
    return isRunnerFace
      ? m.yir_2026_reel_a_little_bit({ persona: runner.name })
      : m.yir_2026_reel_but_mostly();
  };

  const mobileRotation = $derived(flipRotation(flip.mobile, !!runner));
  const desktopRotation = $derived(flipRotation(flip.desktop, !!runner));
  const isMobileRunnerFace = $derived(flip.mobile < 0.6);
  const isDesktopRunnerFace = $derived(flip.desktop < 0.6);
  const stampReveal = (rotation: number) =>
    clamp({ value: (rotation - 135) / 45, min: 0, max: 1 });
  const factsReveal = (rotation: number) =>
    runner ? stampReveal(rotation) : 1;

  let glide = $state(0);
  let finaleKicker = $state<HTMLElement>();
  let cardSlot = $state<HTMLElement>();

  const measureGlide = (sticky: HTMLElement) => {
    if (!cardSlot) return;

    const style = getComputedStyle(sticky);
    const top = finaleKicker?.offsetHeight
      ? finaleKicker.offsetTop
      : cardSlot.offsetTop;

    glide = cardGlide({
      areaTop: parseFloat(style.paddingTop),
      areaBottom: sticky.clientHeight - parseFloat(style.paddingBottom),
      cardTop: top,
      cardBottom: cardSlot.offsetTop + cardSlot.offsetHeight,
    });
  };

  const trackGlide = (sticky: HTMLElement) => {
    const observer = new ResizeObserver(() => measureGlide(sticky));
    observer.observe(sticky);
    if (cardSlot) observer.observe(cardSlot);

    return { destroy: () => observer.disconnect() };
  };

  const cardGlideNow = $derived(glide * (1 - factsReveal(mobileRotation)));
  const mobileKicker = $derived(kicker(isMobileRunnerFace));
  const desktopKicker = $derived(kicker(isDesktopRunnerFace));

  let frame = 0;
  const SETTLED = 0.001;
  const GLIDE = time.seconds(0.25);
  const MONTHS_PLAY = time.seconds(2.4);
  const FRAME = time.fps(60);

  let isFingerDown = false;
  let swipeFrom = 0;
  let lastStepAt = 0;

  const easingFor = (elapsed: number) => {
    if (isFingerDown) return 1;
    return 1 - Math.exp(-elapsed / GLIDE);
  };

  let target: Record<string, number> = {};
  let targetTotal = 0;

  type Geometry = {
    viewport: number;
    scrollable: number;
    scenes: ReadonlyArray<{ top: number; height: number }>;
  };

  let geometry: Geometry = { viewport: 0, scrollable: 1, scenes: [] };

  const PENDING_STOP = time.seconds(1);
  let stops = $state<ReadonlyArray<number>>([]);
  let sceneStops = $state<ReadonlyArray<number>>([]);
  let reelLength = $state(1);
  const fills = $derived(
    chapterFills({ ends: stops.slice(1), position: total * reelLength }),
  );
  let pendingStop: { top: number; at: number; isForward: boolean } | null =
    null;
  let isFastForward = false;

  const readGeometry = () => {
    if (!scroller || !stage) return;

    geometry = {
      viewport: scroller.clientHeight,
      scrollable: Math.max(1, stage.offsetHeight - scroller.clientHeight),
      scenes: sceneElements.map((element) => ({
        top: element.offsetTop,
        height: element.offsetHeight,
      })),
    };

    sceneStops = reelSceneStops({
      scenes: geometry.scenes.map((scene, index) => ({
        id: scenes.at(index) ?? "",
        ...scene,
      })),
      viewport: geometry.viewport,
      scrollable: geometry.scrollable,
      isReduced: reduced,
      isTouch: $isTouch,
    });

    const card = geometry.scenes.at(scenes.indexOf("card"));
    const runnerStop =
      runner && card && $isTouch && !reduced
        ? [Math.round(cardRunnerTop({ ...card, viewport: geometry.viewport }))]
        : [];

    stops = reelStops([...sceneStops, ...runnerStop]);
    reelLength = geometry.scrollable;
  };

  const fastForward = (top: number) => {
    if (!scroller) return;

    isFastForward = true;
    scroller.scrollTo({ top, behavior: "auto" });
    if (!frame) frame = requestAnimationFrame(measure);
  };

  const pageReel = (isForward: boolean) => {
    if (!scroller) return false;

    const now = performance.now();
    if (
      pendingStop &&
      isPageInFlight({
        pending: pendingStop,
        isForward,
        scrollTop: scroller.scrollTop,
        now,
        isAnimating: frame !== 0,
      })
    ) {
      fastForward(pendingStop.top);
      pendingStop = { ...pendingStop, at: 0 };
      return true;
    }

    const from =
      pendingStop && performance.now() - pendingStop.at < PENDING_STOP
        ? pendingStop.top
        : scroller.scrollTop;
    const next = nextReelStop({ stops, from, isForward });
    if (next === null) return false;

    pendingStop = { top: next, at: now, isForward };
    scroller.scrollTo({ top: next, behavior: reduced ? "auto" : "smooth" });
    return true;
  };

  const pageTo =
    (isForward: boolean, isSpace = false) =>
    ({ originalEvent }: { originalEvent: KeyboardEvent }) => {
      if (isSpace && originalEvent.target !== scroller) return;
      if (pageReel(isForward)) originalEvent.preventDefault();
    };

  let lastWheel = { at: 0, delta: 0 };
  let lastPageAt = 0;

  const onWheel = (event: WheelEvent) => {
    if (event.ctrlKey) return;
    if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;

    event.preventDefault();
    const now = performance.now();
    const isNew = isNewWheelGesture({
      gap: now - lastWheel.at,
      sincePage: now - lastPageAt,
      delta: event.deltaY,
      previousDelta: lastWheel.delta,
    });
    lastWheel = { at: now, delta: event.deltaY };

    if (isNew && pageReel(event.deltaY > 0)) lastPageAt = now;
  };

  const pageTriggers: ShortcutTrigger[] = [
    { key: "PageDown", modifier: false, callback: pageTo(true) },
    { key: "PageUp", modifier: false, callback: pageTo(false) },
    { key: " ", modifier: false, callback: pageTo(true, true) },
    { key: " ", modifier: "shift", callback: pageTo(false, true) },
  ];

  const readTargets = () => {
    if (!scroller) return;

    const top = scroller.scrollTop;

    targetTotal = clamp({ value: top / geometry.scrollable, min: 0, max: 1 });
    target = Object.fromEntries(
      geometry.scenes.map((scene, index) => {
        const id = scenes.at(index) ?? "";
        return [
          id,
          sceneProgress({
            scrollTop: top,
            sceneTop: scene.top,
            sceneHeight: scene.height,
            viewportHeight: geometry.viewport,
            isPinnedOnly: id === "monthly" || id === "title",
            pinnedShare: $isTouch ? 1 : PINNED_SHARE,
          }),
        ];
      }),
    );
  };

  const measure = () => {
    frame = 0;
    readTargets();

    const now = performance.now();
    const elapsed = Math.min(now - lastStepAt, FRAME);
    const easing = isFastForward ? 1 : easingFor(elapsed);
    const isPaced = !isFingerDown;
    lastStepAt = now;

    let moving = false;
    const step = (current: number, next: number, limit = Infinity) => {
      const delta = next - current;
      if (Math.abs(delta) < SETTLED) return next;
      moving = true;
      const eased = delta * easing;
      return current + Math.sign(eased) * Math.min(Math.abs(eased), limit);
    };

    const nextTotal = step(total, targetTotal);
    if (nextTotal !== total) total = nextTotal;

    for (const [scene, value] of Object.entries(target)) {
      const current = progress[scene] ?? 0;
      const limit =
        isPaced && !isFastForward && scene === "monthly"
          ? elapsed / MONTHS_PLAY
          : Infinity;
      const next = step(current, value, limit);
      if (next !== current) progress[scene] = next;
    }
    latchLive();

    if (moving) frame = requestAnimationFrame(measure);
    else isFastForward = false;
  };

  const onTouchStart = () => {
    isFingerDown = true;
    swipeFrom = scroller?.scrollTop ?? 0;
  };

  const onTouchEnd = () => {
    isFingerDown = false;
    if (!scroller) return;

    scroller.scrollTo({
      top: swipeTarget({ stops, from: swipeFrom, to: scroller.scrollTop }),
      behavior: reduced ? "auto" : "smooth",
    });
  };

  const onscroll = () => {
    if (!frame) frame = requestAnimationFrame(measure);
  };

  const jumpTo = (scene: string) => {
    scroller?.scrollTo({
      top: sceneStops.at(scenes.indexOf(scene)) ?? 0,
      behavior: reduced ? "auto" : "smooth",
    });
  };

  onMount(() => {
    onopen();
    readGeometry();
    measure();

    const resize = new ResizeObserver(() => {
      readGeometry();
      onscroll();
    });
    if (scroller) resize.observe(scroller);
    scroller?.addEventListener("wheel", onWheel, { passive: false });
    scroller?.addEventListener("touchstart", onTouchStart, { passive: true });
    scroller?.addEventListener("touchend", onTouchEnd);
    scroller?.addEventListener("touchcancel", onTouchEnd);
    if (stage) resize.observe(stage);
    sceneElements.forEach((element) => element && resize.observe(element));
    if (typeof dialog?.showModal === "function") dialog.showModal();
    else dialog?.setAttribute("open", "");
    scroller?.focus();

    const stopWarming = warmImages(collectYirImageUrls(detail));

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      scroller?.removeEventListener("wheel", onWheel);
      scroller?.removeEventListener("touchstart", onTouchStart);
      scroller?.removeEventListener("touchend", onTouchEnd);
      scroller?.removeEventListener("touchcancel", onTouchEnd);
      stopWarming();
    };
  });
</script>

<dialog
  bind:this={dialog}
  class="trakt-yir-reel"
  aria-label={m.yir_2026_replay()}
  use:shortcut={{ trigger: pageTriggers }}
  oncancel={(event) => {
    event.preventDefault();
    onclose();
  }}
>
  <div class="yir-reel-progress" aria-hidden="true">
    {#each fills as fill, index (index)}
      <b class:is-done={fill >= 1} style:--fill={fill}></b>
    {/each}
  </div>
  <button
    class="yir-reel-skip"
    class:is-visible={isSkipVisible}
    type="button"
    inert={!isSkipVisible}
    onclick={onclose}
  >
    {voice.isMe ? m.yir_2026_reel_skip() : m.yir_2026_reel_skip_visitor()}
  </button>

  <YirReelCta isVisible={isCtaVisible} isReducedMotion={reduced} {onclose} />

  <div
    class="yir-reel-scroller"
    bind:this={scroller}
    {onscroll}
    tabindex="-1"
    autofocus
  >
    <div class="yir-reel-stops" aria-hidden="true">
      {#each stops as stop (stop)}
        <span class="yir-reel-stop" style:--stop="{stop}px"></span>
      {/each}
    </div>
    <div class="yir-reel-stage" bind:this={stage}>
      <div class="yir-reel-scenes">
        <section
          class="yir-reel-scene"
          bind:this={sceneElements[0]}
          style:--p={reduced ? 0 : (progress.title ?? 0)}
        >
          <div class="yir-reel-sticky is-title">
            <span class="yir-reel-kicker">{m.yir_2026_reel_presents()}</span>
            <span class="yir-reel-year">{year}</span>
            <span class="yir-reel-sub">
              <MessageWithBold
                message={m.yir_2026_reel_your_year({ name: `<b>${name}</b>` })}
              />
            </span>
            <span class="yir-reel-cue" aria-hidden="true">
              {m.yir_2026_reel_scroll()} ↓
            </span>
          </div>
        </section>

        <section
          class="yir-reel-scene"
          bind:this={sceneElements[1]}
          style:--p={at("hours")}
        >
          <div class="yir-reel-sticky">
            <span class="yir-reel-kicker">
              {voice.isMe
                ? m.yir_2026_reel_you_watched()
                : m.yir_2026_reel_name_watched({ name })}
            </span>
            <span class="yir-reel-huge">
              {toGroupedNumber(Math.round(hours * at("hours")), locale)}
            </span>
            <span class="yir-reel-sub">{m.yir_2026_reel_hours()}</span>
            <span class="yir-reel-sub is-strong is-reveal">
              {m.yir_2026_reel_days_of_screen({
                days: (hours / 24).toFixed(1),
              })}
            </span>
          </div>
        </section>

        <section
          class="yir-reel-scene"
          bind:this={sceneElements[2]}
          style:--p={at("top")}
        >
          <div class="yir-reel-sticky">
            <span class="yir-reel-kicker">{chapters.top()}</span>
            <YirReelPosters {posters} />
            {#if top}
              <span class="yir-reel-big">{top.entry.title}</span>
              <span class="yir-reel-sub">
                {toHumanDuration({ minutes: top.minutes }, languageTag())}
              </span>
            {/if}
          </div>
        </section>

        <section
          class="yir-reel-scene"
          bind:this={sceneElements[3]}
          style:--p={at("streak")}
        >
          <div class="yir-reel-sticky">
            <span class="yir-reel-kicker">{m.yir_2026_reel_streak()}</span>
            <YirReelRing days={result.streak.longest} reach={at("streak")} />
            <span class="yir-reel-sub">{m.yir_2026_reel_days_in_row()}</span>
            {#if streakDates}
              <span class="yir-reel-sub is-strong">
                {toHumanDateRange({ ...streakDates, locale })}
              </span>
            {/if}
          </div>
        </section>

        {#if hasMonthly}
          <section
            class="yir-reel-scene is-monthly"
            bind:this={sceneElements[4]}
            style:--p={at("monthly")}
            style:--months={result.monthly.length}
          >
            <div class="yir-reel-sticky">
              <span class="yir-reel-kicker">
                {m.yir_2026_reel_month_by_month()}
              </span>
              <YirReelMonths
                monthly={result.monthly}
                {monthIndex}
                {year}
                fallback={result.persona}
                overall={primary.name}
                isReducedMotion={reduced}
              />
            </div>
          </section>
        {/if}

        <section
          class="yir-reel-scene is-finale"
          bind:this={sceneElements[scenes.length - 1]}
          style:--p={at("card")}
        >
          <div class="yir-reel-sticky" use:trackGlide>
            <span
              class="yir-reel-kicker is-mobile"
              bind:this={finaleKicker}
              style:--glide="{cardGlideNow}px"
            >
              {mobileKicker}
            </span>
            <div
              class="yir-reel-card-slot is-mobile"
              bind:this={cardSlot}
              style:--glide="{cardGlideNow}px"
            >
              <div
                class="yir-reel-card is-mobile"
                style:--rotation="{mobileRotation}deg"
                style:--appear={Math.min(1, flip.mobile * 3)}
              >
                <YirReelFlipCard
                  {primary}
                  {runner}
                  faces={live.mobile}
                  isFlipped={mobileRotation >= 90}
                />
              </div>
            </div>

            <span class="yir-reel-kicker is-desktop">
              {revealKicker({ confidence: result.confidence, voice })}
            </span>
            <span class="yir-reel-big is-desktop">{primary.name}</span>
            <span class="yir-reel-sub is-desktop">{primary.tagline}</span>

            {#if runner}
              <span
                class="yir-reel-hybrid"
                style:--reveal-mobile={stampReveal(mobileRotation)}
                style:--reveal-desktop={stampReveal(desktopRotation)}
              >
                <YirHybridStamp name={runner.name} />
              </span>
            {/if}
            <span
              class="yir-reel-sub yir-reel-after-flip"
              style:--reveal-mobile={factsReveal(mobileRotation)}
              style:--reveal-desktop={factsReveal(desktopRotation)}
            >
              <MessageWithBold message={rarityCopy} />
            </span>
            <ul
              class="yir-reel-traits yir-reel-after-flip"
              style:--reveal-mobile={factsReveal(mobileRotation)}
              style:--reveal-desktop={factsReveal(desktopRotation)}
            >
              {#each result.traits as trait (trait)}
                <li>{traitLabel(trait)}</li>
              {/each}
            </ul>

            <span class="yir-reel-finale-spacer" aria-hidden="true"></span>
            <nav
              class="yir-reel-chapters yir-reel-after-flip"
              aria-label={m.yir_2026_reel_jump_back()}
              style:--reveal-mobile={factsReveal(mobileRotation)}
              style:--reveal-desktop={factsReveal(desktopRotation)}
              data-hidden-mobile={factsReveal(mobileRotation) < 1}
              data-hidden-desktop={factsReveal(desktopRotation) < 1}
            >
              <span>{m.yir_2026_reel_jump_back()}</span>
              {#each scenes.slice(0, -1) as scene (scene)}
                <button type="button" onclick={() => jumpTo(scene)}>
                  {chapters[scene]?.()}
                </button>
              {/each}
            </nav>
          </div>
        </section>
      </div>

      <aside class="yir-reel-side" aria-hidden="true">
        <div class="yir-reel-side-sticky">
          <span class="yir-reel-kicker">{desktopKicker}</span>
          <div
            class="yir-reel-card"
            style:--rotation="{desktopRotation}deg"
            style:--appear={1}
          >
            <YirReelFlipCard
              {primary}
              {runner}
              faces={live.desktop}
              isFlipped={desktopRotation >= 90}
            />
          </div>
        </div>
      </aside>
    </div>
  </div>
</dialog>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  @mixin split-stage {
    @include for-tablet-lg {
      @content;
    }

    @include for-desktop {
      @content;
    }
  }

  @mixin short-stage {
    @media (max-height: 30rem) {
      @content;
    }
  }

  .trakt-yir-reel {
    --yir-reel-bars-top: calc(env(safe-area-inset-top, 0px) + var(--ni-8));
    --yir-reel-bars-height: var(--ni-4);
    --yir-reel-safe-top: calc(
      var(--yir-reel-bars-top) + var(--yir-reel-bars-height) + var(--ni-24)
    );

    position: fixed;
    inset: 0;
    width: 100%;
    max-width: none;
    height: 100%;
    max-height: none;
    margin: 0;
    padding: 0;
    border: 0;
    overflow: hidden;
    z-index: var(--layer-overlay);

    &::backdrop {
      background: var(--color-yir-background);
    }
    background: var(--color-yir-background);
    color: var(--color-yir-text-primary);
    font-family: var(--yir-font-body);
  }

  .yir-reel-progress {
    position: absolute;
    inset-inline: var(--ni-12);
    top: var(--yir-reel-bars-top);
    display: flex;
    gap: var(--ni-4);
    height: var(--yir-reel-bars-height);
    z-index: var(--layer-raised);
    pointer-events: none;

    b {
      flex: 1;
      height: 100%;
      border-radius: var(--border-radius-xxl);
      background:
        linear-gradient(var(--color-yir-accent), var(--color-yir-accent))
          no-repeat 0 0 / calc(var(--fill) * 100%) 100%,
        var(--color-yir-separator);
      transition: opacity var(--yir-t-quick) var(--yir-ease);
      opacity: 0.7;

      &.is-done {
        opacity: 1;
      }

      :global([dir="rtl"]) & {
        background-position:
          100% 0,
          0 0;
      }
    }
  }

  .yir-reel-skip {
    position: absolute;
    -webkit-tap-highlight-color: transparent;
    bottom: calc(env(safe-area-inset-bottom, 0px) + var(--ni-24));
    inset-inline-end: calc(
      var(--ni-16) +
        max(env(safe-area-inset-left, 0px), env(safe-area-inset-right, 0px))
    );
    z-index: var(--layer-raised);
    padding: var(--ni-6) var(--ni-12);
    border-radius: var(--border-radius-xxl);
    border: none;
    background: none;
    color: var(--color-yir-text-muted);
    font: inherit;
    font-size: var(--font-size-tag);
    cursor: pointer;

    opacity: 0;
    transition:
      opacity var(--yir-t-quick) var(--yir-ease),
      color var(--transition-increment) ease-out;

    &.is-visible {
      opacity: 1;
    }

    @include for-mouse {
      &:hover {
        color: var(--color-yir-text-primary);
      }
    }
  }

  .yir-reel-scroller {
    position: absolute;
    inset: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    outline: none;

    @include for-mouse {
      scroll-snap-type: y proximity;
    }

    @include for-touch {
      scroll-snap-type: y mandatory;
    }
  }

  .yir-reel-stops {
    position: absolute;
    inset-inline: 0;
    top: 0;
    height: 0;
    pointer-events: none;
  }

  .yir-reel-stop {
    position: absolute;
    inset-inline: 0;
    top: var(--stop);
    height: 0;
    scroll-snap-align: start;

    @include for-touch {
      scroll-snap-stop: always;
    }
  }

  .yir-reel-stage {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    max-width: var(--ni-1280);
    margin-inline: auto;

    @include split-stage {
      grid-template-columns: minmax(0, 1fr) minmax(0, 36%);
      gap: var(--ni-48);
      padding-inline: var(--ni-48);
    }
  }

  .yir-reel-scene {
    container-type: inline-size;
    height: 180dvh;

    &.is-finale {
      height: 240dvh;
    }

    &.is-monthly {
      height: calc(100dvh + var(--months) * 45dvh);
    }

    @include split-stage {
      height: 170dvh;

      &.is-finale {
        height: 110dvh;

        @include short-stage {
          height: auto;
          min-height: 110dvh;
        }
      }

      &.is-monthly {
        height: calc(100dvh + var(--months) * 40dvh);
      }
    }
  }

  .yir-reel-sticky {
    position: sticky;
    top: 0;
    box-sizing: border-box;
    height: 100dvh;
    display: flex;
    flex-direction: column;
    justify-content: safe center;
    align-items: center;
    text-align: center;
    gap: var(--ni-12);
    padding: max(var(--ni-64), var(--yir-reel-safe-top)) var(--ni-24)
      var(--ni-64);
    overflow: hidden;
    opacity: clamp(0.15, 0.15 + var(--p) * 2, 1);

    &.is-title,
    .is-monthly > & {
      opacity: 1;
    }
    transform: translateY(calc((1 - min(1, var(--p) * 2)) * var(--ni-32)));

    &.is-title,
    .is-monthly > & {
      transform: none;
    }

    @include split-stage {
      align-items: flex-start;
      text-align: start;
    }

    @include short-stage {
      padding-block: max(var(--ni-48), var(--yir-reel-safe-top)) var(--ni-16);
      gap: var(--ni-6);
    }
  }

  .yir-reel-kicker {
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--color-yir-text-muted);

    .is-title > & {
      opacity: calc(1 - var(--p) * 1.5);
      translate: 0 calc(var(--p) * -1 * var(--ni-80));
    }
  }

  .yir-reel-year {
    font-family: var(--yir-font-display);
    font-size: min(24cqi, 42dvh);
    line-height: 0.85;
    color: var(--color-yir-accent);
    transform: scale(calc(1.15 - 0.15 * var(--p)));
    transform-origin: center;

    .is-title > & {
      translate: 0 calc(var(--p) * -1 * var(--ni-32));
    }

    @include split-stage {
      transform-origin: left center;

      :global([dir="rtl"]) & {
        transform-origin: right center;
      }
    }
  }

  .yir-reel-huge {
    font-family: var(--yir-font-display);
    font-size: min(22cqi, 30dvh);
    line-height: 0.9;
    color: var(--color-yir-accent);
    font-variant-numeric: tabular-nums;
  }

  .yir-reel-big {
    font-family: var(--yir-font-display);
    font-size: min(9cqi, 12dvh, var(--ni-80));
    line-height: 1;
    max-width: 18ch;
  }

  .yir-reel-sub {
    font-size: var(--font-size-title);
    color: var(--color-yir-text-secondary);
    max-width: 32ch;

    .is-title > & {
      opacity: calc(1 - var(--p) * 1.25);
      translate: 0 calc(var(--p) * -1 * var(--ni-56));
    }

    &.is-strong,
    :global(b) {
      font-weight: 700;
      color: var(--color-yir-text-primary);
    }

    &.is-reveal {
      opacity: calc((var(--p) - 0.5) * 3);
      transform: translateY(calc((1 - var(--p)) * var(--ni-24)));
    }
  }

  .yir-reel-cue {
    margin-top: var(--ni-24);
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.2em;
    text-transform: uppercase;
    opacity: calc(1 - var(--p) * 3);
  }

  .yir-reel-card {
    width: min(78vw, calc(62dvh * 5 / 7));
    perspective: 1200px;
    opacity: var(--appear);
    transform: translateY(calc((1 - var(--appear)) * var(--ni-48)))
      scale(calc(0.85 + 0.15 * var(--appear)));

    &.is-mobile {
      width: min(78vw, calc(62dvh * 5 / 7), calc(100cqh * 5 / 7));
    }
  }

  .yir-reel-kicker.is-mobile,
  .yir-reel-card-slot {
    translate: 0 var(--glide, 0px);
  }

  .yir-reel-card-slot {
    flex: 0 1 min(calc(78vw * 7 / 5), 62dvh);
    align-self: stretch;
    min-height: var(--ni-240);
    margin-block-end: var(--ni-16);

    container-type: size;
    display: grid;
    justify-items: center;
    align-items: start;
  }

  .yir-reel-traits {
    display: flex;
    flex-wrap: wrap;
    gap: var(--ni-6);
    margin: 0;
    padding: 0;
    list-style: none;
    justify-content: center;

    @include split-stage {
      justify-content: flex-start;
    }

    li {
      padding: var(--ni-4) var(--ni-12);
      border-radius: var(--border-radius-xxl);
      border: var(--ni-1) solid var(--color-yir-border-subtle);
      font-size: var(--font-size-tag);
    }
  }

  @mixin finale-clears-cta {
    box-sizing: border-box;
    height: auto;
    min-height: 100dvh;
    padding-top: max(var(--ni-64), var(--yir-reel-safe-top));
    padding-bottom: calc(var(--ni-120) + env(safe-area-inset-bottom, 0px));
  }

  .is-finale .yir-reel-sticky {
    @include finale-clears-cta;
    height: 100dvh;
    min-height: min-content;

    @include split-stage {
      box-sizing: content-box;
      height: 100dvh;
      min-height: 0;
      padding-bottom: var(--ni-32);

      @include short-stage {
        @include finale-clears-cta;
      }
    }
  }

  .yir-reel-finale-spacer {
    display: block;
    flex: 1 0 var(--ni-12);

    @include split-stage {
      flex: initial;
      height: var(--ni-120);

      @include short-stage {
        flex: 1 0 var(--ni-24);
        height: auto;
      }
    }
  }

  .yir-reel-chapters {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: var(--ni-6);
    font-size: var(--font-size-tag);
    color: var(--color-yir-text-muted);

    @include split-stage {
      justify-content: flex-start;
    }

    button {
      padding: var(--ni-4) var(--ni-12);
      -webkit-tap-highlight-color: transparent;
      border-radius: var(--border-radius-xxl);
      border: var(--ni-1) solid var(--color-yir-border-subtle);
      background: none;
      color: var(--color-yir-text-secondary);
      font: inherit;
      cursor: pointer;

      &::first-letter {
        text-transform: uppercase;
      }
    }
  }

  .yir-reel-chapters[data-hidden-mobile="true"] {
    pointer-events: none;
  }

  .yir-reel-hybrid,
  .yir-reel-after-flip {
    --reveal: var(--reveal-mobile);

    opacity: var(--reveal);
    transform: translateY(calc((1 - var(--reveal)) * var(--ni-8)));
  }

  .is-desktop,
  .yir-reel-side {
    display: none;
  }

  @include split-stage {
    .yir-reel-hybrid,
    .yir-reel-after-flip {
      --reveal: var(--reveal-desktop);
    }

    .yir-reel-chapters {
      pointer-events: auto;

      &[data-hidden-desktop="true"] {
        pointer-events: none;
      }
    }

    .is-mobile {
      display: none;
    }

    .is-desktop {
      display: block;
    }

    .yir-reel-side {
      display: block;
    }

    .yir-reel-card {
      width: min(100%, calc(70dvh * 5 / 7));
    }
  }

  .yir-reel-side-sticky {
    animation: side-enter calc(var(--yir-beat) * 9) var(--yir-ease)
      calc(var(--yir-beat) * 2) both;
    position: sticky;
    top: 0;
    height: 100dvh;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    gap: var(--ni-16);
  }

  @keyframes side-enter {
    from {
      opacity: 0;
      transform: translateY(var(--ni-32));
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .yir-reel-side-sticky {
      animation: none;
    }

    .yir-reel-scene,
    .yir-reel-scene.is-finale,
    .yir-reel-scene.is-monthly {
      height: auto;
    }

    .yir-reel-sticky {
      position: static;
      height: auto;
      min-height: 100dvh;
    }
  }

  .yir-reel-card {
    view-transition-name: yir-persona-card;
  }
</style>
