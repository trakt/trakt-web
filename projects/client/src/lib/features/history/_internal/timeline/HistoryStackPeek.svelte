<script lang="ts">
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import { useEpisodeSpoilerImage } from "$lib/features/spoilers/useEpisodeSpoilerImage.ts";
  import type { EpisodeActivityHistory } from "$lib/requests/queries/users/episodeActivityHistoryQuery.ts";
  import { EPISODE_COVER_PLACEHOLDER } from "$lib/utils/assets";

  const { entry, depth }: { entry: EpisodeActivityHistory; depth: 1 | 2 } =
    $props();

  const src = $derived(
    useEpisodeSpoilerImage({
      episode: entry.episode,
      show: entry.show,
      variant: "activity",
    }),
  );
</script>

<div class="history-stack-peek" data-depth={depth} aria-hidden="true">
  <CrossOriginImage
    classList="history-stack-peek-image"
    animate={false}
    src={$src ?? EPISODE_COVER_PLACEHOLDER}
    fallback={entry.show.cover.url.thumb}
    alt=""
  />
</div>

<style>
  .history-stack-peek {
    position: absolute;
    inset: 0;
    overflow: hidden;

    border-radius: var(--border-radius-m);
    background-color: var(--color-card-background);
    box-shadow: var(--shadow-base);
    pointer-events: none;

    :global(img.history-stack-peek-image) {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: top;
    }

    &[data-depth="1"] {
      transform: translate(
          calc(var(--ni-10) - var(--ni-1)),
          calc(-1 * (var(--ni-8) + var(--ni-1)))
        )
        scale(0.95);
      filter: brightness(0.65);
    }

    &[data-depth="2"] {
      transform: translate(var(--ni-18), calc(-1 * var(--ni-14))) scale(0.9);
      filter: brightness(0.45);
    }
  }
</style>
