<script lang="ts">
  import { type Snippet, untrack } from "svelte";
  import YoutubePlayerProvider from "$lib/features/player/YoutubePlayerProvider.svelte";
  import type { PlayerContextType } from "$lib/features/player/_internal/createYoutubePlayerContext";
  import { playerContextAccessors } from "$lib/features/player/_internal/playerContextAccessors";

  const {
    context,
    children,
  }: { context: PlayerContextType; children: Snippet } = $props();

  playerContextAccessors.set(untrack(() => context));
</script>

<YoutubePlayerProvider>
  {@render children()}
</YoutubePlayerProvider>
