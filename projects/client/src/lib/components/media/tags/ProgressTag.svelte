<script lang="ts">
  import TagBar from "$lib/components/tags/TagBar.svelte";
  import TagContent from "$lib/components/tags/TagContent.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import type { Snippet } from "svelte";

  type ProgressTagProps = {
    progress: number;
    total?: number;
    tags?: Snippet;
    children?: Snippet;
  };

  const { children, progress, tags, total = 100 }: ProgressTagProps = $props();
</script>

<div
  class="trakt-progress-tag"
  style:--progress-width={`${progress}%`}
  role="progressbar"
  aria-valuenow={progress}
  aria-valuemin={0}
  aria-valuemax={total}
  aria-label={m.tag_label_progress()}
>
  <TagContent>
    <div class="tag-content" data-has-label={Boolean(children)}>
      {#if children}
        <p class="tag bold capitalize no-wrap">
          {@render children()}
        </p>
      {/if}

      {#if tags}
        <TagBar>
          {@render tags()}
        </TagBar>
      {/if}
    </div>
  </TagContent>
</div>

<style lang="scss">
  @use "$style/scss/mixins/index.scss" as *;

  .tag-content {
    position: relative;
    width: 100%;

    display: flex;
    align-items: center;
    justify-content: space-between;

    &[data-has-label="false"] {
      justify-content: flex-end;
    }

    gap: var(--gap-xs);
  }

  .trakt-progress-tag {
    width: 100%;
    min-width: 0;

    :global(.trakt-tag) {
      --progress-bar-spacing: var(--ni-6);
      --progress-bar-offset: calc(var(--progress-bar-spacing) / 2);
      overflow: hidden;
      padding: var(--ni-4) var(--ni-10);

      &::before {
        content: "";
        display: block;
        position: absolute;
        inset-inline-start: var(--progress-bar-offset);
        top: var(--progress-bar-offset);
        width: calc(100% - var(--progress-bar-spacing));
        height: calc(100% - var(--progress-bar-spacing));

        border-radius: inherit;

        width: calc(var(--progress-width) - var(--progress-bar-offset));
        max-width: calc(100% - var(--progress-bar-spacing));
        background-color: var(--color-background-progress-tag);

        transition: width var(--progress-duration, var(--transition-increment))
          var(--progress-easing, ease-in);
      }

      position: relative;
      background: var(--color-background-progress-track-tag);
      color: var(--color-text-progress-tag);
    }

    :global(.trakt-text-tag) {
      color: var(--color-text-progress-tag);
    }
  }
</style>
