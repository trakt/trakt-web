<script lang="ts">
  import CrossOriginImage from "$lib/features/image/components/CrossOriginImage.svelte";
  import type { RecapStill } from "$lib/requests/models/RecapStill.ts";

  const { still, isFace = false }: { still: RecapStill; isFace?: boolean } =
    $props();

  const FACE_WIDTH = 24;
  const MAX_ZOOM = 5;

  const zoom = $derived(
    isFace && still.face
      ? Math.min(MAX_ZOOM, Math.max(1, FACE_WIDTH / still.face))
      : 1,
  );
</script>

<span
  class="trakt-recap-still-thumb"
  class:is-face={isFace}
  style:--still-x={isFace || still.toX == null ? still.x : (still.x + still.toX) / 2}
  style:--still-y={still.y}
  style:--still-zoom={zoom}
>
  <span class="thumb-place">
    <CrossOriginImage src={still.url} alt="" />
  </span>
</span>

<style>
  .trakt-recap-still-thumb {
    --thumb-width: min(var(--ni-112), 30vw);
    --thumb-height: calc(var(--thumb-width) * 9 / 16);
    --place-height: calc(var(--thumb-height) * var(--still-zoom));
    --place-width: calc(var(--place-height) * 16 / 9);

    display: block;
    flex-shrink: 0;
    width: var(--thumb-width);
    height: var(--thumb-height);
    overflow: hidden;
    border-radius: var(--border-radius-m);
    background: var(--color-card-background);

    &.is-face {
      --thumb-width: var(--ni-56);
      --thumb-height: var(--ni-56);

      border-radius: 50%;
    }

    .thumb-place {
      display: block;
      width: var(--place-width);
      height: var(--place-height);
      transform: translate(
        clamp(
          var(--thumb-width) - var(--place-width),
          var(--thumb-width) / 2 - var(--place-width) * var(--still-x) / 100,
          0px
        ),
        clamp(
          var(--thumb-height) - var(--place-height),
          var(--thumb-height) / 2 - var(--place-height) * var(--still-y) / 100,
          0px
        )
      );
    }

    :global(img) {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }
</style>
