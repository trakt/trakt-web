<script lang="ts">
  import LoadingIndicator from "$lib/components/icons/LoadingIndicator.svelte";
</script>

<div class="trakt-signing-in">
  <LoadingIndicator size="large" />
</div>

<style>
  .trakt-signing-in {
    position: fixed;
    inset: 0;
    z-index: var(--layer-top);

    display: grid;
    place-items: center;

    background: var(--color-background);
  }
</style>
