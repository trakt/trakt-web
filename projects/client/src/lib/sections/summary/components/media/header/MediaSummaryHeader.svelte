<script lang="ts">
  import { FeatureFlag } from "$lib/features/feature-flag/models/FeatureFlag";
  import RenderFor from "$lib/guards/RenderFor.svelte";
  import RenderForFeature from "$lib/guards/RenderForFeature.svelte";
  import type { MediaStudio } from "$lib/requests/models/MediaStudio";
  import type { Snippet } from "svelte";
  import { fade } from "svelte/transition";
  import MediaSummary from "../MediaSummary.svelte";
  import MediaSummaryV2 from "../v2/MediaSummary.svelte";
  import MastheadSummaryHeader from "./MastheadSummaryHeader.svelte";
  import type { SummaryHeaderProps } from "./SummaryHeaderProps.ts";

  /*
    Picks which summary header a page gets.

    This component owns EVERY width, both for the masthead and for the
    fall-back. That is why the shipped header is rendered here rather than by
    the pages: with the device split living in two places, a page showed the
    masthead on desktop and the old header on a phone at the same time, and no
    single file said which header you actually get. The masthead carries its
    own responsive behaviour down to the smallest screens instead.
  */
  const {
    contextualContent,
    socialContent,
    sentiment,
    studios,
    ...target
  }: SummaryHeaderProps & {
    contextualContent?: Snippet;
    /* Only the shipped headers carry this slot. */
    socialContent?: Snippet;
    /* Only the shipped mobile header needs this; the masthead does not. */
    studios: MediaStudio[];
  } = $props();
</script>

{#snippet shippedHeader()}
  <RenderFor audience="all" device={["mobile", "tablet-sm"]}>
    <MediaSummaryV2 {...target} {socialContent} />
  </RenderFor>

  <RenderFor audience="all" device={["tablet-lg", "desktop"]}>
    <MediaSummary {...target} {socialContent} {contextualContent} />
  </RenderFor>
{/snippet}

<!--
  Fades in whichever header wins, because both arrive at the same moment:
  the page held the space with a silhouette while the title's data was in
  flight (see SummaryHeaderSkeleton), and swapping one for the other without a
  fade is the pop that silhouette exists to avoid.
-->
<div class="trakt-summary-header-reveal" in:fade={{ duration: 320 }}>
  <RenderForFeature flag={FeatureFlag.SummaryHeaderMasthead} audience="director">
    {#snippet enabled()}
      <MastheadSummaryHeader {...target} {sentiment} />
    {/snippet}

    {@render shippedHeader()}
  </RenderForFeature>
</div>

<style>
  /* A wrapper for the fade only - it must not introduce a box of its own. */
  .trakt-summary-header-reveal {
    display: contents;
  }
</style>
