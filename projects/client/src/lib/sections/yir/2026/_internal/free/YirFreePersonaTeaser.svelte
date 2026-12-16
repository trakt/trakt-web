<script lang="ts">
  import {
    type YirPersonaId,
    YirPersonaIdSchema,
  } from "$lib/requests/models/YirPersonaId.ts";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import { time } from "$lib/utils/timing/time.ts";
  import { onMount } from "svelte";
  import { cubicIn, cubicOut } from "svelte/easing";
  import { personaAccent } from "../persona/personaAccent";
  import { personaCopy } from "../persona/personaCopy";

  const {
    accentOf = personaAccent,
  }: { accentOf?: (id: YirPersonaId) => string } = $props();

  const PERSONAS = YirPersonaIdSchema.options;
  const HOLD = time.seconds(2.5);
  const FLIP = time.seconds(0.2);

  const isReducedMotion = useMedia(WellKnownMediaQuery.reducedMotion);

  let teaser: HTMLElement;
  let deck = $state<ReadonlyArray<YirPersonaId>>(PERSONAS);
  let index = $state(0);
  let isFlipping = $state(false);

  const current = $derived(deck.at(index % deck.length) ?? PERSONAS[0]);

  function shuffle(ids: ReadonlyArray<YirPersonaId>) {
    return ids
      .map((id) => ({ id, order: Math.random() }))
      .toSorted((a, b) => a.order - b.order)
      .map(({ id }) => id);
  }

  function flip(
    _node: Element,
    { from, delay, out }: { from: number; delay: number; out: boolean },
  ) {
    return {
      delay: isFlipping ? delay : 0,
      duration: isFlipping ? FLIP : 0,
      easing: out ? cubicIn : cubicOut,
      css: (t: number) =>
        `transform: rotateX(${(1 - t) * from}deg); opacity: ${t};`,
    };
  }

  onMount(() => {
    deck = shuffle(PERSONAS);

    let isInView = false;
    const observer = new IntersectionObserver(([entry]) => {
      isInView = entry?.isIntersecting ?? false;
    });
    observer.observe(teaser);

    const timer = setInterval(() => {
      if (!isInView || document.hidden || $isReducedMotion) return;
      isFlipping = true;
      index = index + 1;
    }, HOLD);

    return () => {
      clearInterval(timer);
      observer.disconnect();
    };
  });
</script>

<span class="trakt-yir-free-persona-teaser" bind:this={teaser}>
  {#each PERSONAS as id (id)}
    <span
      class="persona-spacer"
      aria-hidden="true"
      style:--name-length={personaCopy(id).name.length}
    >
      {personaCopy(id).name}
    </span>
  {/each}
  {#key current}
    <span
      class="persona-name"
      style:--persona-accent={accentOf(current)}
      style:--name-length={personaCopy(current).name.length}
      in:flip={{ from: -90, delay: FLIP, out: false }}
      out:flip={{ from: 90, delay: 0, out: true }}
    >
      {personaCopy(current).name}
    </span>
  {/key}
</span>

<style lang="scss">
  .trakt-yir-free-persona-teaser {
    display: grid;
    place-items: start center;
    width: 100%;
    container-type: inline-size;
    perspective: var(--ni-200);

    .persona-spacer,
    .persona-name {
      grid-area: 1 / 1;

      font-family: var(--yir-font-display);
      font-size: min(
        var(--yir-persona-teaser-max, var(--ni-32)),
        calc(190cqi / var(--name-length))
      );
      font-weight: 700;
      line-height: 1;
      letter-spacing: -0.02em;
      white-space: nowrap;
    }

    .persona-spacer {
      visibility: hidden;
    }

    .persona-name {
      color: var(--persona-accent);
      backface-visibility: hidden;
    }
  }
</style>
