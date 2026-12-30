<script lang="ts">
  import TrackIcon from "$lib/components/icons/TrackIcon.svelte";
  import { onMount } from "svelte";
  import DelightGlow from "./_internal/DelightGlow.svelte";
  import { squash } from "./squash.ts";
  import { vibrate } from "./vibrate.ts";

  let root = $state<HTMLElement>();

  onMount(() => {
    squash({ element: root?.closest("button, a"), depth: 0.92 });
    vibrate(8);
  });
</script>

<span class="trakt-squashed-tick" bind:this={root}>
  <TrackIcon state="watched" />
  <DelightGlow />
</span>

<style>
  .trakt-squashed-tick {
    position: relative;
    display: inline-flex;
  }
</style>
