<script lang="ts">
  import { useSeasonalTheme } from "$lib/features/theme/useSeasonalTheme";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import { debounceTime } from "rxjs";
  import MonthInReview from "../month-in-review/MonthInReview.svelte";
  import YirSplash from "../year-in-review/YirSplash.svelte";
  import YirStrip from "../year-in-review/YirStrip.svelte";
  import BannerContainer from "./BannerContainer.svelte";
  import { useReviewBanners } from "./useReviewBanners";

  const now = new Date();
  const { yir, mir } = useReviewBanners(now);
  const { hasSplashScreen } = useSeasonalTheme();
  const isSeasonalSplashOpen = hasSplashScreen.pipe(debounceTime(0));
</script>

{#if $yir?.moment === "splash" && $isSeasonalSplashOpen === false}
  <YirSplash year={$yir.year} onDismiss={$yir.markSplashSeen} />
{/if}

{#if $yir?.moment === "entry" || $yir?.moment === "compact"}
  {#snippet yearInReview()}
    <BannerContainer>
      <YirStrip
        year={$yir.year}
        isCompact={$yir.moment === "compact"}
        onDismiss={$yir.dismiss}
      />
    </BannerContainer>
  {/snippet}

  <RenderFor audience="all" device={["mobile", "tablet-sm"]}>
    {@render yearInReview()}
  </RenderFor>

  <RenderFor audience="all" device={["tablet-lg", "desktop"]} input={["touch"]}>
    {@render yearInReview()}
  </RenderFor>
{/if}

{#if $mir?.isVisible}
  {#snippet monthInReview()}
    <BannerContainer>
      <MonthInReview
        onDismiss={$mir.dismiss}
        month={$mir.month}
        hiddenUntil={$mir.hiddenUntil}
      />
    </BannerContainer>
  {/snippet}

  <RenderFor audience="all" device={["mobile", "tablet-sm"]}>
    {@render monthInReview()}
  </RenderFor>

  <RenderFor audience="all" device={["tablet-lg", "desktop"]} input={["touch"]}>
    {@render monthInReview()}
  </RenderFor>
{/if}
