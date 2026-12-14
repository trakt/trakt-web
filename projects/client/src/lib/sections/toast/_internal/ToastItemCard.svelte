<script lang="ts">
  import Card from "$lib/components/card/Card.svelte";
  import type { LastWatchedItem } from "$lib/features/toast/models/LastWatchedItem";
  import type { MediaEntry } from "$lib/requests/models/MediaEntry.ts";
  import type { MediaType } from "$lib/requests/models/MediaType.ts";
  import type { NowPlayingItem } from "$lib/requests/models/NowPlayingItem";
  import ToastEpisodeCover from "./ToastEpisodeCover.svelte";
  import ToastMediaCover from "./ToastMediaCover.svelte";

  type MediaItem = { type: MediaType; media: MediaEntry };

  type ToastItemCardProps = {
    item: NowPlayingItem | LastWatchedItem | MediaItem;
    variant?: "cover" | "poster";
  };

  const { item, variant = "cover" }: ToastItemCardProps = $props();

  const cardWidth = $derived(
    variant === "poster"
      ? "calc(var(--height-toast-card) * 2 / 3)"
      : "var(--width-toast-card)",
  );
</script>

<Card
  variant="transparent"
  --width-card={cardWidth}
  --height-card="var(--height-toast-card)"
  --height-card-cover="var(--height-toast-card)"
>
  {#if item.type === "movie"}
    <ToastMediaCover type="movie" media={item.media} {variant} />
  {/if}

  {#if item.type === "episode"}
    <ToastEpisodeCover episode={item.media} show={item.show} />
  {/if}

  {#if item.type === "show"}
    <ToastMediaCover type="show" media={item.media} {variant} />
  {/if}
</Card>
