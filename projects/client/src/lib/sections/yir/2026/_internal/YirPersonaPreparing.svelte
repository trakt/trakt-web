<script lang="ts">
  import LoadingIndicator from "$lib/components/icons/LoadingIndicator.svelte";
  import * as m from "$lib/features/i18n/messages.ts";

  const { isDelayed }: { isDelayed: boolean } = $props();
</script>

<div class="trakt-yir-persona-preparing" role="status">
  {#if isDelayed}
    <span>{m.yir_2026_persona_delayed()}</span>
  {:else}
    <LoadingIndicator />
    <span>{m.yir_2026_persona_preparing()}</span>
  {/if}
</div>

<style lang="scss">
  .trakt-yir-persona-preparing {
    position: sticky;
    top: var(--ni-16);
    z-index: var(--layer-raised);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: var(--ni-8);
    width: fit-content;
    margin: var(--ni-16) auto;
    padding: var(--ni-8) var(--ni-16);
    background: var(--color-background);
    color: var(--color-text-primary);
    border-radius: var(--border-radius-m);
    font-size: var(--font-size-tag);
  }
</style>
