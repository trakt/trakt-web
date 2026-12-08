<script lang="ts">
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import * as m from "$lib/features/i18n/messages";
  import { whenInViewport } from "$lib/utils/actions/whenInViewport";
  import { loadShareImageFileOnce } from "./loadShareImageFileOnce";
  import { readFileAsDataUrl } from "./readFileAsDataUrl";
  import type { YirShareTileProps } from "./YirShareTileProps";

  const {
    label,
    alt,
    src,
    fileName,
    ratio,
    actions,
    onready,
  }: YirShareTileProps = $props();

  type TileState =
    | { status: "idle" | "loading" | "failed" }
    | { status: "ready"; file: File; preview: string };

  let tile = $state<TileState>({ status: "idle" });

  const load = async () => {
    tile = { status: "loading" };

    try {
      const file = await loadShareImageFileOnce({ url: src, fileName, fetch });
      tile = { status: "ready", file, preview: await readFileAsDataUrl(file) };
      onready?.(file);
    } catch {
      tile = { status: "failed" };
    }
  };
</script>

<figure
  class="yir-share-tile"
  data-state={tile.status}
  style:--yir-share-ratio={ratio}
  use:whenInViewport={{ callback: load, rootMargin: "50%" }}
>
  <div class="yir-share-tile-stage">
    <div class="yir-share-tile-frame">
      {#if tile.status === "ready"}
        <img class="yir-share-tile-image" src={tile.preview} {alt} />
      {:else if tile.status === "failed"}
        <div class="yir-share-tile-failed">
          <span>{m.yir_2026_share_load_failed()}</span>
          <button class="yir-share-tile-retry" type="button" onclick={load}>
            {m.button_text_retry()}
          </button>
        </div>
      {:else}
        <Skeleton height="100%" radius="0" />
      {/if}
    </div>
  </div>

  <figcaption class="yir-share-tile-footer">
    <span class="yir-share-tile-label">{label}</span>
    {#if tile.status === "ready"}
      <span class="yir-share-tile-actions">
        {@render actions(tile.file)}
      </span>
    {/if}
  </figcaption>
</figure>

<style lang="scss">
  .yir-share-tile {
    display: flex;
    flex-direction: column;
    margin: 0;
    width: 100%;
  }

  .yir-share-tile-stage {
    display: grid;
    align-items: var(--yir-share-stage-align, center);
    height: var(--yir-share-stage-height, auto);
  }

  .yir-share-tile-frame {
    aspect-ratio: var(--yir-share-ratio);
    overflow: hidden;
    border-radius: var(--border-radius-l);
    background: var(--color-yir-surface-raised);
    box-shadow: 0 var(--ni-24) var(--ni-48)
      color-mix(in srgb, var(--color-shadow) 40%, transparent);
  }

  .yir-share-tile[data-state="ready"] .yir-share-tile-frame {
    box-shadow:
      0 0 0 var(--ni-2)
        color-mix(in srgb, var(--color-yir-accent) 55%, transparent),
      0 var(--ni-24) var(--ni-48)
        color-mix(in srgb, var(--color-shadow) 70%, transparent),
      0 0 var(--ni-32)
        color-mix(in srgb, var(--color-yir-accent) 20%, transparent);
  }

  .yir-share-tile-image {
    display: block;
    width: 100%;
    height: 100%;
  }

  .yir-share-tile-failed {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--ni-12);
    height: 100%;
    padding: var(--ni-16);
    box-sizing: border-box;
    text-align: center;
    font-size: var(--font-size-tag);
    color: var(--color-yir-text-muted);
  }

  .yir-share-tile-retry {
    padding: var(--ni-8) var(--ni-16);
    border: 0;
    border-radius: var(--border-radius-xxl);
    background: var(--color-yir-surface-chip);
    color: var(--color-yir-text-primary);
    font: inherit;
    cursor: pointer;

    &:focus-visible {
      outline: var(--ni-2) solid var(--color-yir-text-primary);
      outline-offset: var(--ni-2);
    }
  }

  .yir-share-tile-footer {
    display: var(--yir-share-footer-display, flex);
    align-items: center;
    justify-content: space-between;
    gap: var(--ni-8);
    height: var(--yir-share-footer-height, var(--ni-56));
  }

  .yir-share-tile-label {
    font-family: var(--yir-font-mono);
    font-size: var(--font-size-tag);
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--color-yir-text-accent);
  }

  .yir-share-tile-actions {
    display: flex;
    gap: var(--ni-8);
  }
</style>
