<script lang="ts">
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import { useReviewBanners } from "../_internal/useReviewBanners.ts";
  import YirPill from "./YirPill.svelte";

  const { yir } = useReviewBanners(new Date());
</script>

<RenderFor
  audience="authenticated"
  device={["tablet-lg", "desktop"]}
  input={["mouse"]}
>
  {#if $yir?.moment === "entry" || $yir?.moment === "compact"}
    <YirPill year={$yir.year} />
  {/if}
</RenderFor>
