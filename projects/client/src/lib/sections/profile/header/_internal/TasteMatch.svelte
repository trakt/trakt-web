<script lang="ts">
  import Link from "$lib/components/link/Link.svelte";
  import { useDiscover } from "$lib/features/filters/useDiscover.ts";
  import * as m from "$lib/features/i18n/messages.ts";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import { quintOut } from "svelte/easing";
  import { profileDrawerNavigation } from "../../_internal/profileDrawerNavigation.ts";
  import { useMatch } from "../../_internal/useMatch.ts";
  import { matchLabel } from "../../components/_internal/matchLabel.ts";
  import { useTasteMatchReveal } from "./useTasteMatchReveal.ts";

  // The sweep and the count share one clock and one curve (the header's
  // cubic-bezier(.22, 1, .36, 1)), so the ring fills as the number climbs.
  const REVEAL_MS = 1200;

  const RING = {
    ring: { box: 96, radius: 44, stroke: 3, dots: "1 9" },
    capsule: { box: 40, radius: 18, stroke: 2.5, dots: "1 6" },
  } as const;

  const { slug, size = "ring" }: { slug: string; size?: "ring" | "capsule" } =
    $props();

  const { mode } = useDiscover();
  const { match, isLoading } = $derived(useMatch({ slug, mode: $mode }));
  const reveal = $derived(useTasteMatchReveal(slug));
  const isRevealed = $derived(reveal.isRevealed);

  const isReducedMotion = useMedia(WellKnownMediaQuery.reducedMotion);

  const { buildMatchDrawerLink } = profileDrawerNavigation();
  const drawerLink = $derived(buildMatchDrawerLink());

  const geometry = $derived(RING[size]);
  const circumference = $derived(2 * Math.PI * geometry.radius);
  const score = $derived($match ? Math.round($match.score) : null);
  const verdict = $derived(score == null ? "" : matchLabel(score));

  let isOpen = $state(false);
  let progress = $state(0);

  // Open one frame after the reveal so the ring is painted sealed first and
  // the sweep has somewhere to start from.
  $effect(() => {
    if (!$isRevealed || score == null || isOpen) return;

    const frame = requestAnimationFrame(() => (isOpen = true));
    return () => cancelAnimationFrame(frame);
  });

  $effect(() => {
    if (!isOpen || score == null) return;

    if ($isReducedMotion) {
      progress = 1;
      return;
    }

    const start = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const elapsed = Math.min(1, (now - start) / REVEAL_MS);
      progress = quintOut(elapsed);
      if (elapsed < 1) frame = requestAnimationFrame(tick);
    };

    progress = 0;
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  });

  const shownScore = $derived(Math.round((score ?? 0) * progress));
  const offset = $derived(
    circumference * (1 - ((score ?? 0) / 100) * progress),
  );
</script>

{#snippet content()}
  <span class="taste-match-ring" aria-hidden="true">
    <span class="taste-match-glow"></span>
    <svg
      width={geometry.box}
      height={geometry.box}
      viewBox="0 0 {geometry.box} {geometry.box}"
    >
      <circle
        class="ring-track"
        cx={geometry.box / 2}
        cy={geometry.box / 2}
        r={geometry.radius}
        stroke-width={geometry.stroke}
      />
      <circle
        class="ring-dots"
        cx={geometry.box / 2}
        cy={geometry.box / 2}
        r={geometry.radius}
        stroke-width={geometry.stroke}
        stroke-dasharray={geometry.dots}
      />
      <circle
        class="ring-fill"
        cx={geometry.box / 2}
        cy={geometry.box / 2}
        r={geometry.radius}
        stroke-width={geometry.stroke}
        stroke-dasharray={circumference}
        stroke-dashoffset={offset}
      />
    </svg>
    <span class="taste-match-score">{isOpen ? `${shownScore}%` : "?"}</span>
  </span>

  <span class="taste-match-copy">
    <span class="taste-match-kicker">{m.text_taste_match()}</span>
    {#if size === "ring"}
      <span class="taste-match-verdict">
        {isOpen ? verdict : m.text_taste_match_sealed()}
      </span>
      <span class="taste-match-sub" class:is-hint={!isOpen}>
        {isOpen ? m.text_taste_match_basis() : m.text_taste_match_reveal_hint()}
      </span>
    {:else}
      <span class="taste-match-verdict" class:is-hint={!isOpen}>
        {isOpen ? verdict : m.text_taste_match_reveal_hint()}
      </span>
    {/if}
  </span>
{/snippet}

<!-- The ring and copy stay mounted through the reveal; only the hit target
     on top changes from a reveal button to the match drawer link. Swapping
     the whole body would rebuild the ring and skip the sweep. -->
{#if $isLoading || score != null}
  <div class="trakt-taste-match" data-size={size} class:is-open={isOpen}>
    <span class="taste-match-body" aria-hidden="true">
      {@render content()}
    </span>

    <span class="taste-match-hit">
      {#if isOpen && score != null}
        <Link
          {...drawerLink}
          color="inherit"
          label={m.match_pill_aria_label({ score, label: verdict })}
        >
          <span class="taste-match-hit-fill"></span>
        </Link>
      {:else}
        <button
          class="taste-match-reveal"
          type="button"
          disabled={$isLoading}
          aria-busy={$isLoading}
          aria-label={m.button_label_reveal_taste_match()}
          onclick={reveal.markRevealed}
        ></button>
      {/if}
    </span>
  </div>
{/if}

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-taste-match {
    position: relative;

    --ring-box: var(--ni-96);
    --glow-reach: var(--ni-22);
    --glow-strength: 34%;
    --font-size-match-score: calc(var(--ni-24) + var(--ni-2));
    --font-size-match-kicker: var(--ni-11);
    --font-size-match-verdict: calc(var(--ni-16) + var(--ni-1));
    --font-size-match-sub: calc(var(--ni-12) + var(--ni-1));
    --hint-color: color-mix(
      in oklch,
      var(--purple-300) var(--profile-tier-kicker-dark-share),
      var(--purple-600)
    );

    flex: none;

    :global(.trakt-link) {
      text-decoration: none;
    }

    &[data-size="capsule"] {
      --ring-box: var(--ni-40);
      --glow-reach: var(--ni-10);
      --glow-strength: 40%;
      --font-size-match-score: var(--font-size-text-small);
      --font-size-match-kicker: var(--font-size-tag);
      --font-size-match-verdict: calc(var(--ni-12) + var(--ni-1));
    }
  }

  .taste-match-body {
    position: relative;
    display: flex;
    align-items: center;
    gap: var(--ni-18);

    color: var(--color-text-primary);
    text-align: start;

    border-radius: var(--border-radius-xl);

    [data-size="capsule"] & {
      gap: var(--ni-10);
      block-size: var(--ni-48);
      padding-block: var(--ni-4);
      padding-inline: var(--ni-4) var(--ni-16);
      box-sizing: border-box;

      background: color-mix(in srgb, var(--color-foreground) 5%, transparent);
    }
  }

  .taste-match-hit {
    position: absolute;
    inset: 0;

    border-radius: var(--border-radius-xl);

    .taste-match-reveal,
    :global(.trakt-link) {
      all: unset;

      display: block;
      inline-size: 100%;
      block-size: 100%;

      border-radius: inherit;
      cursor: pointer;
    }

    .taste-match-reveal:disabled {
      cursor: default;
    }

    .taste-match-reveal:focus-visible,
    :global(.trakt-link:focus-visible) {
      outline: var(--border-thickness-xs) solid var(--color-foreground);
      outline-offset: var(--ni-4);
    }
  }

  .taste-match-hit-fill {
    display: block;
    inline-size: 100%;
    block-size: 100%;
  }

  .taste-match-ring {
    position: relative;
    flex: none;

    display: flex;
    align-items: center;
    justify-content: center;

    inline-size: var(--ring-box);
    block-size: var(--ring-box);

    svg {
      position: absolute;
      inset: 0;
      transform: rotate(-90deg);
    }

    circle {
      fill: none;
    }
  }

  .taste-match-glow {
    position: absolute;
    inset: calc(-1 * var(--glow-reach));

    border-radius: 50%;
    background: radial-gradient(
      closest-side,
      color-mix(in srgb, var(--purple-500) var(--glow-strength), transparent),
      transparent
    );

    opacity: 0;
    transition: opacity 0.9s ease;

    .is-open & {
      opacity: 1;
    }
  }

  .ring-track {
    stroke: color-mix(in srgb, var(--color-foreground) 8%, transparent);
  }

  .ring-dots {
    stroke: color-mix(in srgb, var(--color-foreground) 28%, transparent);
    stroke-linecap: round;
    transition: opacity 0.4s ease;

    .is-open & {
      opacity: 0;
    }
  }

  .ring-fill {
    stroke: var(--purple-400);
    stroke-linecap: round;
  }

  .taste-match-score {
    position: relative;

    font-size: var(--font-size-match-score);
    font-weight: 800;
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;
  }

  .taste-match-copy {
    display: flex;
    flex-direction: column;
    gap: var(--ni-4);
    min-inline-size: var(--ni-148);

    [data-size="capsule"] & {
      gap: var(--ni-3);
      min-inline-size: 0;
    }
  }

  .taste-match-kicker {
    @include caption;
    white-space: nowrap;
    color: var(--color-text-secondary);
  }

  .taste-match-verdict {
    font-size: var(--font-size-match-verdict);
    line-height: var(--ni-22);
    font-weight: 800;
    white-space: nowrap;

    [data-size="capsule"] & {
      line-height: var(--ni-16);
    }

    &.is-hint {
      color: var(--hint-color);
    }
  }

  .taste-match-sub {
    font-size: var(--font-size-match-sub);
    line-height: var(--ni-18);
    white-space: nowrap;
    color: var(--color-text-secondary);

    &.is-hint {
      color: var(--hint-color);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .ring-dots,
    .taste-match-glow {
      transition: none;
    }
  }
</style>
