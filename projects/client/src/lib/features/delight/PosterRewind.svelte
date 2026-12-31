<script lang="ts">
  import { prefersReducedMotion } from "$lib/utils/devices/prefersReducedMotion.ts";
  import { onMount } from "svelte";
  import { delightMoments } from "./delightMoments.ts";
  import type { PosterRewindProps } from "./PosterRewindProps.ts";
  import RewindTape from "./_internal/RewindTape.svelte";

  const { type, id, src, runtime }: PosterRewindProps = $props();

  let play = $state(0);
  let isPlaying = $state(false);

  onMount(() => {
    const subscription = delightMoments.subscribe((moment) => {
      if (moment.type !== "rewatch" || prefersReducedMotion()) return;

      const { watch } = moment;
      if (watch.type !== type || watch.media.id !== id) return;

      play += 1;
      isPlaying = true;
    });

    return () => subscription.unsubscribe();
  });
</script>

{#if isPlaying}
  {#key play}
    <RewindTape {src} {runtime} onend={() => (isPlaying = false)} />
  {/key}
{/if}
