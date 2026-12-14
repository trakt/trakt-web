<script lang="ts">
  import { lineClamp } from "$lib/components/text/lineClamp";
  import SpoilerBlur from "$lib/features/spoilers/components/SpoilerBlur.svelte";
  import type { ShareOpinion } from "$lib/requests/models/ShareOpinion";
  import { of } from "rxjs";

  const { opinion }: { opinion: ShareOpinion | null } = $props();

  const isSpoilerHidden = of(true);

  const note = $derived(opinion?.note?.text?.trim() ? opinion.note : null);
</script>

{#snippet noteText(text: string)}
  <p class="trakt-thread-item-note" use:lineClamp={{ lines: 2 }}>
    {text}
  </p>
{/snippet}

{#if note?.text}
  {#if note.spoiler}
    <SpoilerBlur {isSpoilerHidden} revealType="comment">
      {@render noteText(note.text)}
    </SpoilerBlur>
  {:else}
    {@render noteText(note.text)}
  {/if}
{/if}

<style>
  .trakt-thread-item-note {
    min-width: 0;
    line-height: 1.5;
    color: var(--color-text-primary);
    overflow-wrap: anywhere;
  }
</style>
