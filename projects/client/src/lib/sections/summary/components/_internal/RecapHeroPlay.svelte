<script lang="ts">
  import ActionButton from "$lib/components/buttons/ActionButton.svelte";
  import PlayArrowIcon from "$lib/components/icons/PlayArrowIcon.svelte";

  const { label, onclick }: { label: string; onclick: () => void } = $props();
</script>

<span class="trakt-recap-hero-play">
  <ActionButton {label} style="ghost" size="xlarge" {onclick}>
    <PlayArrowIcon />
  </ActionButton>
</span>

<style>
  .trakt-recap-hero-play {
    --color-foreground: var(--shade-10);
    --icon-button-ghost-background: color-mix(
      in srgb,
      var(--shade-940) 72%,
      transparent
    );

    flex-shrink: 0;
  }
</style>
