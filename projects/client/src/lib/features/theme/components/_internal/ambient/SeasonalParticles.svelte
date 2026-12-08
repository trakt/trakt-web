<script lang="ts">
  import type { SeasonalThemeId } from "$lib/features/theme/models/SeasonalThemeId";
  import { confettiPainter } from "./painters/confettiPainter";
  import { emberPainter } from "./painters/emberPainter";
  import { snowPainter } from "./painters/snowPainter";
  import ParticleBackground from "./ParticleBackground.svelte";

  const { themeId }: { themeId: SeasonalThemeId } = $props();
</script>

{#if themeId === "halloween"}
  <ParticleBackground painter={emberPainter} />
{/if}

{#if themeId === "christmas"}
  <ParticleBackground painter={snowPainter} />
{/if}

{#if themeId === "new-year"}
  <ParticleBackground painter={confettiPainter} />
{/if}
