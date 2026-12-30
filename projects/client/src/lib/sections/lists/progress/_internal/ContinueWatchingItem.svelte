<script lang="ts">
  import { continueWatchingTitles } from "$lib/features/delight/continueWatchingTitles.ts";
  import { toMediaKey } from "$lib/features/offline/toMediaKey.ts";
  import type { MovieProgressEntry } from "$lib/requests/models/MovieProgressEntry";
  import type { UpNextEntry } from "$lib/requests/models/UpNextEntry";
  import { onMount } from "svelte";
  import UpNextItem from "./UpNextItem.svelte";
  import { useHiddenShows } from "./useHiddenShows";

  const {
    entry,
    style,
  }: {
    entry: UpNextEntry | MovieProgressEntry;
    style: "summary" | "cover";
  } = $props();

  onMount(() => {
    continueWatchingTitles.add(
      "show" in entry
        ? toMediaKey("show", entry.show.id)
        : toMediaKey("movie", entry.id),
    );
  });

  const { ids: hidden } = $derived(useHiddenShows());

  const target = $derived(
    "show" in entry
      ? {
          episode: entry,
          show: entry.show,
          status: $hidden.has(entry.show.id)
            ? ("hidden" as const)
            : ("watching" as const),
        }
      : { movie: entry, playbackId: entry.playbackId },
  );
</script>

<UpNextItem {style} {...target} />
