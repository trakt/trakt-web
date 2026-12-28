<script lang="ts">
  import WatchWithFriendLink from "./_internal/WatchWithFriendLink.svelte";
  import { useWatchWith } from "./useWatchWith.ts";

  const { slug }: { slug: string } = $props();

  const { isActive } = useWatchWith();
</script>

{#if $isActive}
  <WatchWithFriendLink {slug} />
{/if}
