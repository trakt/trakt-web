<script lang="ts">
  import ArrowDownToLineIcon from "$lib/components/icons/ArrowDownToLineIcon.svelte";
  import ExternalLinkIcon from "$lib/components/icons/ExternalLinkIcon.svelte";
  import Skeleton from "$lib/components/skeleton/Skeleton.svelte";
  import ShareIconExperiment from "$lib/features/experiment/ShareIconExperiment.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { YirShareImagePickerProps } from "./YirShareImagePickerProps";
  import type { YirShareSheet } from "./YirShareSheet";

  type YirShareImage = YirShareSheet["images"][number];

  const { images, mode, previewOf, onPick }: YirShareImagePickerProps =
    $props();

  const LABELS = {
    feed: m.yir_2026_share_image_feed,
    story: m.yir_2026_share_image_story,
  };

  let loaded = $state<Partial<Record<YirShareImage["format"], boolean>>>({});
</script>

{#snippet content(image: YirShareImage)}
  {@const src = previewOf(image)}
  <span class="image-frame">
    {#if !src || !loaded[image.format]}
      <Skeleton height="100%" radius="var(--border-radius-m)" />
    {/if}
    {#if src}
      <img
        {src}
        alt=""
        class:is-loaded={loaded[image.format]}
        onload={() => (loaded = { ...loaded, [image.format]: true })}
      />
    {/if}
  </span>
  <span class="image-label bold">
    {#if mode === "open"}
      <ExternalLinkIcon />
    {:else if mode === "save"}
      <ArrowDownToLineIcon />
    {:else}
      <ShareIconExperiment />
    {/if}
    {LABELS[image.format]()}
  </span>
{/snippet}

<div class="trakt-yir-share-image-picker">
  {#each images as image (image.format)}
    {#if mode === "open"}
      <a
        class="image-option"
        data-format={image.format}
        href={image.url}
        target="_blank"
        onclick={() => onPick(image)}
      >
        {@render content(image)}
      </a>
    {:else}
      <button
        type="button"
        class="image-option"
        data-format={image.format}
        disabled={!previewOf(image)}
        onclick={() => onPick(image)}
      >
        {@render content(image)}
      </button>
    {/if}
  {/each}
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-yir-share-image-picker {
    display: flex;
    gap: var(--gap-s);

    .image-option {
      all: unset;
      box-sizing: border-box;

      min-width: 0;

      display: flex;
      flex-direction: column;
      gap: var(--gap-xs);

      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      transition: opacity var(--transition-increment) ease-in-out;

      &[data-format="feed"] {
        flex: 1 1 0;

        .image-frame {
          aspect-ratio: 1;
        }
      }

      &[data-format="story"] {
        flex: 0.5625 1 0;

        .image-frame {
          aspect-ratio: 9 / 16;
        }
      }

      .image-frame {
        display: grid;

        > :global(*) {
          grid-area: 1 / 1;
        }
      }

      img {
        width: 100%;
        height: 100%;

        object-fit: cover;
        border-radius: var(--border-radius-m);

        opacity: 0;
        transition: opacity var(--transition-increment) ease-in-out;

        &.is-loaded {
          opacity: 1;
        }
      }

      &:focus-visible img {
        outline: var(--ni-2) solid var(--color-text-primary);
        outline-offset: var(--ni-2);
      }

      &:disabled {
        cursor: progress;
      }
    }

    .image-label {
      align-self: center;

      display: inline-flex;
      align-items: center;
      gap: var(--ni-6);

      padding: var(--ni-8) var(--ni-16);
      border-radius: var(--border-radius-xxl);
      background: var(--color-option-list-background);

      transition: background-color var(--transition-increment) ease-in-out;

      :global(svg) {
        flex: none;
        width: 1.125em;
        height: 1.125em;
      }
    }

    @include for-mouse {
      .image-option:not(:disabled):hover .image-label {
        background: color-mix(
          in srgb,
          var(--color-option-list-background) 70%,
          var(--color-text-primary)
        );
      }
    }
  }
</style>
