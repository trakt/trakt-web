<script lang="ts">
  import PeopleIcon from "$lib/components/icons/PeopleIcon.svelte";
  import SummaryPoster from "$lib/components/summary/SummaryPoster.svelte";
  import StemTag from "$lib/components/tags/StemTag.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { PersonSummary } from "$lib/requests/models/PersonSummary";
  import { GlobalEventBus } from "$lib/utils/events/GlobalEventBus.ts";
  import { tick, type Snippet } from "svelte";
  import { fade } from "svelte/transition";
  import type { ManyFace } from "./ManyFace.ts";
  import { type FanPose, toFanLayout } from "./toFanLayout.ts";

  /*
    The Many Faces: for an actor who has died, the portrait becomes a hand of
    the characters they played. Tap it and the faces fan out along the
    portrait's foot; the row under it turns into their years. The face in
    front is reported up so the masthead's backdrop can follow it.
  */
  type ManyFacesProps = {
    person: PersonSummary;
    faces: ReadonlyArray<ManyFace>;
    startIndex?: number;
    watchedTag?: Snippet;
    bandSrc?: string | null;
    isFaceFront?: boolean;
  };

  let {
    person,
    faces,
    startIndex,
    watchedTag,
    bandSrc = $bindable(null),
    isFaceFront = $bindable(false),
  }: ManyFacesProps = $props();

  const EDGE = 16;
  const SWIPE = 36;
  const ARROW_STEP: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };
  const HIDDEN: FanPose = { x: 0, scale: 1, rotate: 0, z: 0, isSeen: false };

  const initialIndex = () => startIndex ?? faces.length - 1;

  let active = $state(initialIndex());
  let kept = $state(initialIndex());
  let isOpen = $state(false);
  let isSpread = $state(false);
  let titleFits = $state(true);

  let width = $state(0);
  let room = $state(0);
  let laneStart = $state(0);
  let laneWidth = $state(0);
  let dir = $state(1);

  let root = $state<HTMLElement>();
  let row = $state<HTMLElement>();
  let character = $state<HTMLElement>();
  const cards: HTMLButtonElement[] = $state([]);
  const years: HTMLButtonElement[] = $state([]);

  let pointerX: number | null = null;
  let wasSwipe = false;

  const poses = $derived(
    toFanLayout({
      count: faces.length,
      active,
      isOpen,
      isSpread,
      width,
      room,
    }),
  );
  const activeFace = $derived(faces.at(active));
  /* Faces are dealt by year, so a year shared by two films gets one stop. */
  const yearStops = $derived(
    faces.flatMap((face, index) =>
      index > 0 && face.year != null && faces.at(index - 1)?.year === face.year
        ? []
        : [
            {
              key: face.key,
              label: face.year ?? m.text_many_faces_photo(),
              index,
            },
          ],
    ),
  );
  const activeYear = $derived(
    yearStops.findLastIndex((stop) => stop.index <= active),
  );
  const roles = $derived(faces.filter((face) => face.year != null));
  const span = $derived({
    count: roles.length,
    first: roles.at(0)?.year ?? "",
    last: roles.at(-1)?.year ?? "",
  });

  $effect(() => {
    const face = faces.at(active);
    if (!face) return;
    isFaceFront = face.movieId != null;
    if (face.movieId != null) bandSrc = face.src;
  });

  $effect(() => {
    void active;
    void width;
    if (!character) return;
    titleFits = true;
    tick().then(() => {
      if (!character) return;
      titleFits = character.scrollWidth <= character.clientWidth + 1;
    });
  });

  $effect(() => {
    if (!isOpen) return;
    years.at(activeYear)?.scrollIntoView({
      inline: "center",
      block: "nearest",
      behavior: "smooth",
    });
  });

  /*
    The fan may reach the nearer edge of the viewport and no further; on a
    phone the lane clips the next face where the screen ends, so it peeks in
    without the page scrolling sideways.
  */
  function measure() {
    if (!root) return;
    const rect = root.getBoundingClientRect();
    const viewport = document.documentElement.clientWidth;
    dir = getComputedStyle(root).direction === "rtl" ? -1 : 1;
    width = rect.width;
    room = Math.min(rect.left, viewport - rect.right) + rect.width / 2 - EDGE;
    laneStart = dir === 1 ? -rect.left : -(viewport - rect.right);
    laneWidth = viewport;
  }

  $effect(() => {
    if (!root) return;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  });

  function settle(
    _: HTMLElement,
    onsettledchange: (isSettled: boolean) => void,
  ) {
    onsettledchange(true);
    return { destroy: () => onsettledchange(false) };
  }

  function focusActive() {
    tick().then(() => cards.at(active)?.focus({ preventScroll: true }));
  }

  function hasFocus() {
    const focused = document.activeElement;
    return Boolean(root?.contains(focused) || row?.contains(focused));
  }

  function open() {
    isOpen = true;
    isSpread = false;
    focusActive();
  }

  function keep() {
    kept = active;
    isOpen = false;
  }

  function browse(index: number) {
    active = Math.min(Math.max(index, 0), faces.length - 1);
    if (hasFocus()) focusActive();
  }

  function onCardClick(index: number) {
    if (wasSwipe) {
      wasSwipe = false;
      return;
    }
    if (!isOpen) return open();
    if (index === active) return keep();
    browse(index);
  }

  function onPointerDown(event: PointerEvent) {
    pointerX = event.clientX;
    wasSwipe = false;
  }

  function onPointerUp(event: PointerEvent) {
    if (pointerX == null || !isOpen) return;
    const distance = event.clientX - pointerX;
    pointerX = null;
    if (Math.abs(distance) < SWIPE) return;
    wasSwipe = true;
    browse(active - Math.sign(distance) * dir);
  }

  function onHover(event: PointerEvent, isEntering: boolean) {
    if (event.pointerType !== "mouse" || isOpen) return;
    isSpread = isEntering;
  }

  function onKeydown(event: KeyboardEvent) {
    if (!isOpen || !hasFocus()) return;
    if (event.key === "Escape") {
      active = kept;
      isOpen = false;
      focusActive();
      return;
    }
    const step = ARROW_STEP[event.key];
    if (!step) return;
    event.preventDefault();
    browse(active + step * dir);
  }

  function onDocumentClick(event: MouseEvent) {
    if (!isOpen) return;
    const target = event.target as Node;
    if (root?.contains(target) || row?.contains(target)) return;
    keep();
  }

  $effect(() => {
    const bus = GlobalEventBus.getInstance();
    const unregister = [
      bus.register("keydown", onKeydown),
      bus.register("resize", measure),
      bus.register("click", onDocumentClick),
    ];
    return () => unregister.forEach((destroy) => destroy());
  });
</script>

{#snippet faceRow()}
  <div class="many-faces-row" bind:this={row}>
    {#if isOpen}
      <div class="many-faces-years">
        {#each yearStops as stop, index (stop.key)}
          <button
            type="button"
            class="many-faces-year"
            data-active={index === activeYear}
            bind:this={years[index]}
            onclick={() => browse(stop.index)}
          >
            {stop.label}
          </button>
        {/each}
      </div>
    {:else}
      {@render watchedTag?.()}
      <button
        type="button"
        class="many-faces-chip"
        aria-expanded={isOpen}
        onclick={open}
      >
        <StemTag>
          {#snippet icon()}
            <PeopleIcon />
          {/snippet}
          <p class="bold uppercase no-wrap">
            {m.tag_text_many_faces_count(span)}
          </p>
        </StemTag>
      </button>
    {/if}
  </div>
{/snippet}

<SummaryPoster
  src={person.headshot.url.medium}
  alt={person.name}
  tags={faceRow}
  isPriority
>
  {#snippet stage({ onsettledchange })}
    <div
      class="trakt-many-faces"
      bind:this={root}
      use:settle={onsettledchange}
      style:--lane-start="{laneStart}px"
      style:--lane-width="{laneWidth}px"
      style:--deck-width="{width}px"
    >
      <div class="many-faces-lane">
        <div class="many-faces-deck">
          {#each faces as face, index (face.key)}
            {@const pose = poses.at(index) ?? HIDDEN}
            <button
              type="button"
              class="many-faces-card"
              data-front={index === active}
              data-seen={pose.isSeen}
              tabindex={pose.isSeen ? 0 : -1}
              aria-hidden={!pose.isSeen}
              aria-label={face.character
                ? m.aria_label_many_faces_face({
                    character: face.character,
                    title: face.title ?? "",
                    year: face.year ?? "",
                  })
                : person.name}
              style:transform="translateX({pose.x * width * dir}px) rotate({pose.rotate *
                dir}deg) scale({pose.scale})"
              style:z-index={pose.z}
              bind:this={cards[index]}
              onclick={() => onCardClick(index)}
              onpointerdown={onPointerDown}
              onpointerup={onPointerUp}
              onpointerenter={(event) => onHover(event, true)}
              onpointerleave={(event) => onHover(event, false)}
            >
              <img src={face.src} alt="" draggable="false" decoding="async" />
            </button>
          {/each}
        </div>
      </div>

      {#if activeFace?.character}
        {#key active}
          <p
            class="many-faces-label"
            data-title-fits={titleFits}
            in:fade={{ duration: 200 }}
          >
            <span class="label-character" bind:this={character}>
              {m.person_portrait_label_as_character({
                character: activeFace.character,
              })}
            </span>
            {#if activeFace.title}
              <span class="label-title">· {activeFace.title}</span>
            {/if}
          </p>
        {/key}
      {/if}
    </div>
  {/snippet}
</SummaryPoster>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-many-faces {
    position: absolute;
    top: 0;
    inset-inline: 0;
    aspect-ratio: var(--poster-aspect-ratio);
    isolation: isolate;
  }

  /*
    As wide as the viewport and clipped on that axis only, so the hand can
    stand proud of the band above while a peeking face ends at the screen.
  */
  .many-faces-lane {
    position: absolute;
    inset-block: 0;
    inset-inline-start: var(--lane-start);
    width: var(--lane-width);

    overflow-x: clip;
    overflow-y: visible;
    pointer-events: none;
  }

  .many-faces-deck {
    position: absolute;
    inset-block: 0;
    inset-inline-start: calc(-1 * var(--lane-start));
    width: var(--deck-width);
  }

  .many-faces-card {
    all: unset;

    position: absolute;
    inset: 0;

    overflow: hidden;
    border-radius: var(--summary-poster-radius);
    background: var(--color-background);
    box-shadow: var(--summary-poster-shadow, var(--shadow-raised));

    cursor: pointer;
    pointer-events: auto;
    touch-action: pan-y;
    transform-origin: 50% 100%;
    transition:
      transform calc(var(--transition-increment) * 3)
        cubic-bezier(0.34, 1.2, 0.64, 1),
      box-shadow var(--transition-increment) ease-in-out;

    &[data-seen="false"] {
      box-shadow: none;
    }

    &:focus-visible {
      outline: var(--ni-2) solid var(--color-text-primary);
      outline-offset: var(--ni-2);
    }

    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;

      pointer-events: none;
      user-select: none;
    }

    @media (prefers-reduced-motion: reduce) {
      transition: none;
    }
  }

  /* The character portrait's own label, from the cast-tap flip. */
  .many-faces-label {
    position: absolute;
    inset-inline: var(--ni-12);
    bottom: var(--ni-12);
    z-index: 60;

    display: flex;
    gap: var(--ni-4);
    width: fit-content;
    max-width: calc(100% - var(--ni-12) * 2);
    margin: 0 auto;
    padding: var(--ni-6) var(--ni-12);
    box-sizing: border-box;

    border-radius: var(--border-radius-xl);
    background: var(--color-background-cover-tag);
    box-shadow: var(--shadow-cover-tag);
    backdrop-filter: blur(var(--ni-12));
    -webkit-backdrop-filter: blur(var(--ni-12));

    color: var(--shade-10);
    white-space: nowrap;
    pointer-events: none;

    .label-character,
    .label-title {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;

      font-size: var(--ni-12);
      line-height: var(--ni-16);
      font-weight: 600;
    }

    .label-character {
      flex-shrink: 1;
    }

    .label-title {
      flex: none;
      opacity: 0.7;
    }

    &[data-title-fits="false"] .label-title {
      position: absolute;
      visibility: hidden;
    }
  }

  /* One row, held at the years' height in both states, so opening never moves the page. */
  .many-faces-row {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--ni-8);

    height: var(--ni-28);
  }

  .many-faces-chip {
    all: unset;

    display: inline-flex;
    border-radius: var(--border-radius-pill);
    cursor: pointer;

    &:focus-visible {
      outline: var(--ni-2) solid var(--color-text-primary);
      outline-offset: var(--ni-2);
    }
  }

  .many-faces-years {
    display: flex;
    gap: var(--ni-2);
    flex: none;

    width: min(var(--ni-640), 100vw - var(--ni-32));
    padding-inline: var(--ni-36);
    box-sizing: border-box;
    overflow-x: auto;
    scrollbar-width: none;

    /* Black is alpha data for the mask, not a colour. */
    mask-image: linear-gradient(
      to right,
      transparent,
      #000 var(--ni-36),
      #000 calc(100% - var(--ni-36)),
      transparent
    );

    &::-webkit-scrollbar {
      display: none;
    }
  }

  .many-faces-year {
    all: unset;
    flex: none;

    padding: var(--ni-6) var(--ni-10);
    border-radius: var(--border-radius-pill);

    color: var(--color-text-secondary);
    font-size: calc(var(--ni-12) + var(--ni-1));
    line-height: var(--ni-16);
    font-weight: 500;
    white-space: nowrap;
    cursor: pointer;

    &:first-child {
      margin-inline-start: auto;
    }

    &:last-child {
      margin-inline-end: auto;
    }

    &[data-active="true"] {
      background: var(--color-text-primary);
      color: var(--color-background);
      font-weight: 700;
    }

    &:focus-visible {
      outline: var(--ni-2) solid var(--color-text-primary);
      outline-offset: calc(-1 * var(--ni-2));
    }
  }
</style>
