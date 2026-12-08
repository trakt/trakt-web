<script lang="ts">
  import type { SeasonalThemeId } from "$lib/features/theme/models/SeasonalThemeId";
  import * as m from "$lib/features/i18n/messages.ts";
  import { SEASONAL_THEMES } from "$lib/features/theme/constants";
  import { resolveSeasonalWindow } from "$lib/features/theme/utils/resolveSeasonalWindow";
  import { useMedia, WellKnownMediaQuery } from "$lib/stores/css/useMedia";
  import ParticleBackground from "./ambient/ParticleBackground.svelte";
  import { fireworkPainter } from "./ambient/painters/fireworkPainter";
  import { snowfallPainter } from "./ambient/painters/snowfallPainter";
  import { confettiPainter } from "./ambient/painters/confettiPainter";
  import SeasonalParticles from "./ambient/SeasonalParticles.svelte";
  import BaseSplashscreen from "./BaseSplashscreen.svelte";
  import ChristmasSquare from "./christmas/ChristmasSquare.svelte";
  import SeasonalGarland from "./decor/SeasonalGarland.svelte";
  import HalloweenFog from "./halloween/HalloweenFog.svelte";
  import HalloweenJackOLantern from "./halloween/HalloweenJackOLantern.svelte";
  import HalloweenMoon from "./halloween/HalloweenMoon.svelte";
  import NewYearMedallion from "./new-year/NewYearMedallion.svelte";
  import NewYearMidnightFireworks from "./new-year/NewYearMidnightFireworks.svelte";
  import NewYearSky from "./new-year/NewYearSky.svelte";
  import NewYearSkyline from "./new-year/NewYearSkyline.svelte";
  import SplashCenterpiece from "./splash/SplashCenterpiece.svelte";

  const {
    themeId,
    hasSplashScreen,
    onDismiss,
  }: {
    themeId: SeasonalThemeId;
    hasSplashScreen: boolean;
    onDismiss: () => void;
  } = $props();

  const uid = $props.id();
  const isReducedMotion = useMedia(WellKnownMediaQuery.reducedMotion);

  const upcomingYear = resolveSeasonalWindow({
    ...SEASONAL_THEMES["new-year"],
    now: new Date(),
  }).end.year;

  const greeting = $derived.by(() => {
    switch (themeId) {
      case "halloween":
        return {
          title: m.header_seasonal_greeting_halloween(),
          text: m.text_seasonal_greeting_halloween(),
        };
      case "christmas":
        return {
          title: m.header_seasonal_greeting_christmas(),
          text: m.text_seasonal_greeting_christmas(),
        };
      case "new-year":
        return {
          title: m.header_seasonal_greeting_new_year(),
          text: m.text_seasonal_greeting_new_year(),
        };
      default:
        return null;
    }
  });
</script>

{#if greeting}
  <BaseSplashscreen
    {hasSplashScreen}
    {onDismiss}
    closeColor={themeId === "new-year" ? "default" : "purple"}
  >
    {#if themeId === "christmas"}
      <ChristmasSquare />
    {/if}

    {#if themeId === "new-year"}
      <NewYearSky />
    {/if}

    {#if !$isReducedMotion}
      {#key themeId}
        {#if themeId === "christmas"}
          <ParticleBackground painter={snowfallPainter} />
        {:else if themeId === "new-year"}
          <ParticleBackground painter={confettiPainter} />
          <ParticleBackground painter={fireworkPainter} />
        {:else}
          <SeasonalParticles {themeId} />
        {/if}
      {/key}
    {/if}

    {#if themeId === "halloween"}
      <HalloweenFog />
    {/if}

    {#if themeId === "christmas"}
      <SeasonalGarland variant="lights" />
    {/if}

    {#if themeId === "new-year"}
      <SeasonalGarland variant="bunting" />
      <NewYearSkyline />
    {/if}

    <div
      class="trakt-seasonal-greeting"
      data-season={themeId}
      style="--greeting-wobble: url(#{uid}-wobble)"
    >
      {#if themeId === "halloween"}
        <svg class="greeting-filters" aria-hidden="true">
          <filter id="{uid}-wobble">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.03"
              numOctaves="2"
              seed="7"
            />
            <feDisplacementMap in="SourceGraphic" scale="6" />
          </filter>
        </svg>
      {/if}

      {#if themeId !== "christmas"}
        <SplashCenterpiece {themeId}>
          {#snippet backdrop()}
            {#if themeId === "halloween"}
              <HalloweenMoon />
            {/if}

            {#if themeId === "new-year"}
              <NewYearMidnightFireworks />
            {/if}
          {/snippet}

          {#snippet emblem()}
            {#if themeId === "halloween"}
              <HalloweenJackOLantern />
            {/if}

            {#if themeId === "new-year"}
              <NewYearMedallion />
            {/if}
          {/snippet}
        </SplashCenterpiece>
      {/if}

      <div class="greeting-copy">
        {#if themeId === "new-year"}
          <span class="greeting-year">{upcomingYear}</span>
          <span class="greeting-rule"></span>
        {/if}

        <div class="greeting-banner">
          {#if themeId === "new-year"}
            <span class="greeting-glow" aria-hidden="true"
              >{greeting.title}</span
            >
          {/if}
          <h1 class="greeting-title">{greeting.title}</h1>
        </div>

        <p class="greeting-text">{greeting.text}</p>
        <p class="greeting-signoff small">
          {m.text_seasonal_greeting_signoff()}
        </p>
      </div>
    </div>
  </BaseSplashscreen>
{/if}

<style>
  .trakt-seasonal-greeting {
    --title-gradient: linear-gradient(
      110deg,
      var(--purple-200) 0%,
      var(--shade-10) 30%,
      var(--purple-100) 45%,
      var(--shade-10) 55%,
      var(--purple-300) 100%
    );
    --title-glow: color-mix(in srgb, var(--purple-400) 70%, transparent);
    --greeting-text-color: var(--shade-100);
    --greeting-signoff-color: var(--purple-200);

    position: relative;

    display: flex;
    flex-direction: column;
    align-items: center;
    gap: min(var(--ni-40), 4vh);

    padding-inline: var(--ni-24);
    margin-bottom: min(16vh, var(--ni-120));
    text-align: center;

    color: var(--shade-10);

    .greeting-filters {
      position: absolute;
      width: 0;
      height: 0;
    }

    .greeting-copy {
      position: relative;

      display: flex;
      flex-direction: column;
      align-items: center;
      gap: var(--gap-s);
    }

    .greeting-banner {
      position: relative;
      max-width: 100%;
    }

    .greeting-title {
      position: relative;

      font-size: clamp(var(--ni-28), min(10vw, 9vh), var(--ni-64));
      font-weight: 900;
      line-height: 1.05;
      letter-spacing: -0.02em;

      background: var(--title-gradient);
      background-size: 250% 100%;
      background-position: 100% 0;
      background-clip: text;
      color: transparent;

      filter: blur(0) drop-shadow(0 0 var(--ni-24) var(--title-glow));

      animation:
        greeting-focus 800ms cubic-bezier(0.22, 1, 0.36, 1) 900ms backwards,
        greeting-shimmer 5s ease-in-out 1700ms infinite;
    }

    .greeting-text {
      max-width: var(--ni-320);
      color: var(--greeting-text-color);

      animation: greeting-rise 600ms ease-out 1200ms both;
    }

    .greeting-signoff {
      color: var(--greeting-signoff-color);
      text-transform: uppercase;
      letter-spacing: 0.16em;

      animation: greeting-rise 600ms ease-out 1400ms both;
    }

    &[data-season="halloween"] {
      --title-gradient: linear-gradient(
        110deg,
        var(--green-100) 0%,
        var(--shade-10) 30%,
        var(--yellow-50) 45%,
        var(--shade-10) 60%,
        var(--green-200) 100%
      );
      --title-glow: color-mix(in srgb, var(--green-400) 65%, transparent);
      --greeting-text-color: var(--shade-50);
      --greeting-signoff-color: var(--orange-300);

      margin-top: min(var(--ni-64), 6vh);

      .greeting-banner {
        filter: var(--greeting-wobble);
        transform-origin: center bottom;
        animation: greeting-crooked 7s ease-in-out 1.7s infinite;
      }

      .greeting-title {
        rotate: -3deg;
      }
    }

    &[data-season="christmas"] {
      --title-gradient: linear-gradient(
        175deg,
        var(--yellow-50) 0%,
        var(--yellow-100) 35%,
        var(--yellow-300) 62%,
        var(--yellow-50) 100%
      );
      --title-glow: color-mix(in srgb, var(--orange-300) 45%, transparent);
      --greeting-text-color: var(--shade-10);
      --greeting-signoff-color: var(--yellow-200);

      align-self: flex-start;
      gap: var(--gap-s);
      margin-top: calc(
        env(safe-area-inset-top, 0px) + clamp(var(--ni-64), 10vh, var(--ni-112))
      );
      margin-bottom: 0;

      .greeting-title {
        padding-inline: 0.1em;

        font-family: "Trakt Christmas Display", Georgia, serif;
        font-size: clamp(var(--ni-40), min(10vw, 9vh), var(--ni-80));
        font-style: italic;
        font-weight: 700;
        letter-spacing: -0.01em;
        line-height: 1.1;

        background-size: 100% 100%;
        filter: blur(0)
          drop-shadow(
            0 var(--ni-2) var(--ni-2)
              color-mix(in srgb, var(--shade-1000) 60%, transparent)
          )
          drop-shadow(0 0 var(--ni-24) var(--title-glow));

        animation: greeting-focus 900ms cubic-bezier(0.22, 1, 0.36, 1) 500ms
          backwards;
      }

      .greeting-text,
      .greeting-signoff {
        text-shadow: 0 var(--ni-1) var(--ni-8)
          color-mix(in srgb, var(--shade-1000) 80%, transparent);
      }

      .greeting-text {
        max-width: min(var(--ni-440), 86vw);
      }
    }

    &[data-season="new-year"] {
      --title-gradient: linear-gradient(
        110deg,
        var(--shade-300) 0%,
        var(--shade-10) 30%,
        var(--blue-100) 45%,
        var(--shade-10) 60%,
        var(--shade-400) 100%
      );
      --title-glow: color-mix(in srgb, var(--blue-200) 30%, transparent);
      --greeting-text-color: var(--shade-100);
      --greeting-signoff-color: var(--yellow-50);

      gap: min(var(--ni-32), 3.5vh);

      .greeting-copy {
        gap: var(--gap-m);
      }

      .greeting-title,
      .greeting-glow {
        font-size: clamp(var(--ni-24), min(8vw, 7vh), var(--ni-48));
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.08em;
      }

      .greeting-title {
        filter: none;
        animation: greeting-focus 800ms cubic-bezier(0.22, 1, 0.36, 1) 900ms
          backwards;
      }

      .greeting-glow {
        position: absolute;
        inset: 0;

        line-height: 1.05;
        color: var(--title-glow);

        filter: blur(var(--ni-12));

        animation: glow-in 800ms ease-out 900ms backwards;
      }

      .greeting-text {
        opacity: 0.85;
      }

      .greeting-signoff {
        letter-spacing: 0.28em;
      }
    }

    .greeting-year {
      font-family: "Trakt New Year Display", Georgia, serif;
      font-size: clamp(var(--ni-64), min(24vw, 15vh), var(--ni-144));
      font-weight: 400;
      line-height: 0.95;
      letter-spacing: 0.04em;
      margin-inline-end: -0.04em;
      font-variant-numeric: lining-nums;

      background:
        linear-gradient(
            100deg,
            transparent 35%,
            color-mix(in srgb, var(--shade-10) 90%, transparent) 50%,
            transparent 65%
          )
          no-repeat,
        linear-gradient(
          180deg,
          var(--shade-10) 0%,
          var(--blue-50) 45%,
          var(--shade-200) 100%
        );
      background-size:
        300% 100%,
        100% 100%;
      background-position:
        150% 0,
        0 0;
      background-clip: text;
      color: transparent;

      filter: drop-shadow(
        0 0 var(--ni-32) color-mix(in srgb, var(--blue-200) 25%, transparent)
      );

      animation:
        year-reveal 1400ms cubic-bezier(0.22, 1, 0.36, 1) 600ms backwards,
        year-sheen 1600ms ease-in-out 3400ms both;
    }

    .greeting-rule {
      width: min(60%, var(--ni-200));
      height: var(--ni-1);

      background: linear-gradient(
        90deg,
        transparent,
        color-mix(in srgb, var(--shade-10) 55%, transparent) 50%,
        transparent
      );
      transform-origin: center;

      animation: rule-draw 1000ms cubic-bezier(0.22, 1, 0.36, 1) 1000ms both;
    }

    &:dir(rtl) .greeting-title,
    &:dir(rtl) .greeting-glow,
    &:dir(rtl) .greeting-signoff {
      letter-spacing: normal;
    }
  }

  @keyframes year-reveal {
    from {
      opacity: 0;
      scale: 1.06;
      translate: 0 var(--ni-8);
    }
  }

  @keyframes year-sheen {
    to {
      background-position:
        -50% 0,
        0 0;
    }
  }

  @keyframes rule-draw {
    from {
      opacity: 0;
      scale: 0 1;
    }
  }

  @keyframes greeting-focus {
    from {
      opacity: 0;
      transform: scale(0.8);
      filter: blur(var(--ni-16))
        drop-shadow(
          0 0 0 color-mix(in srgb, var(--title-glow), transparent 100%)
        );
    }
  }

  @keyframes glow-in {
    from {
      opacity: 0;
    }
  }

  @keyframes greeting-shimmer {
    0%,
    100% {
      background-position: 100% 0;
    }
    50% {
      background-position: 0 0;
    }
  }

  @keyframes greeting-rise {
    from {
      opacity: 0;
      transform: translateY(var(--ni-12));
    }
  }

  @keyframes greeting-unfurl {
    from {
      opacity: 0;
      clip-path: inset(0 50%);
    }
    to {
      opacity: 1;
      clip-path: inset(-100%);
    }
  }

  @keyframes greeting-crooked {
    0%,
    100% {
      transform: rotate(0deg);
    }
    50% {
      transform: rotate(2deg) translateY(calc(var(--ni-4) * -1));
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .trakt-seasonal-greeting .greeting-year,
    .trakt-seasonal-greeting .greeting-title,
    .trakt-seasonal-greeting .greeting-glow,
    .trakt-seasonal-greeting .greeting-text,
    .trakt-seasonal-greeting .greeting-signoff,
    .trakt-seasonal-greeting .greeting-banner,
    .trakt-seasonal-greeting .greeting-rule {
      animation: none;
    }
  }
</style>
