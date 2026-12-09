<script lang="ts">
  import type { YirDetail } from "$lib/requests/models/YirDetail";
  import type { YirPersonaResult } from "$lib/requests/models/YirPersonaResult";
  import Yir2026SceneList from "./Yir2026SceneList.svelte";

  const {
    detail,
    slug,
    year,
    result = null,
  }: {
    detail: YirDetail | null;
    slug: string;
    year: number;
    /** The persona result, for the card the review closes on. */
    result?: YirPersonaResult | null;
  } = $props();
</script>

<!-- The list's data hooks bind to one profile and year when it mounts, so it
     mounts once the detail lands and remounts for another profile or year. -->
{#if detail}
  {#key `${slug}-${year}`}
    <Yir2026SceneList {detail} {slug} {year} {result} />
  {/key}
{/if}
