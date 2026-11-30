<script lang="ts">
  const PREVIEW_OPACITIES = [0.6, 0.4, 0.25];

  const { node }: { node: "dot" | "poster" } = $props();
</script>

<div class="trakt-locked-timeline-preview" data-node={node} aria-hidden="true">
  {#each PREVIEW_OPACITIES as opacity (opacity)}
    <div class="locked-row" style="--locked-opacity: {opacity}">
      <span class="locked-node"></span>
      <span class="locked-card"></span>
    </div>
  {/each}
</div>

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-locked-timeline-preview {
    position: relative;

    display: flex;
    flex-direction: column;
    gap: var(--gap-s);

    &[data-node="dot"] {
      --locked-node-width: var(--ni-28);
      --locked-node-height: var(--ni-28);
      --locked-node-aspect: auto;
      --locked-node-offset: var(--ni-10);
      --locked-node-radius: 50%;
      --locked-line-inset: var(--ni-14);
    }

    &[data-node="poster"] {
      --locked-node-width: var(--ni-36);
      --locked-node-height: auto;
      --locked-node-aspect: 2 / 3;
      --locked-node-offset: var(--ni-4);
      --locked-node-radius: var(--ni-6);
      --locked-line-inset: var(--ni-18);
    }

    &::before {
      content: "";
      position: absolute;
      top: var(--locked-line-inset);
      bottom: var(--locked-line-inset);
      inset-inline-start: calc(var(--locked-node-width) / 2 - 1px);

      width: var(--ni-2);
      background-color: color-mix(
        in srgb,
        var(--color-text-primary) 14%,
        transparent
      );
    }

    .locked-row {
      position: relative;

      display: flex;
      gap: var(--gap-s);

      opacity: var(--locked-opacity);

      @include spoiler-blur();
    }

    .locked-node {
      flex-shrink: 0;

      width: var(--locked-node-width);
      height: var(--locked-node-height);
      aspect-ratio: var(--locked-node-aspect);
      margin-top: var(--locked-node-offset);

      border-radius: var(--locked-node-radius);
      background-color: var(--purple-800);
      box-shadow: 0 0 0 var(--border-thickness-s) var(--color-card-background);
    }

    .locked-card {
      flex: 1;
      height: var(--ni-88);

      border-radius: var(--border-radius-m);
      background: color-mix(in srgb, var(--color-text-primary) 4%, transparent);
    }
  }
</style>
