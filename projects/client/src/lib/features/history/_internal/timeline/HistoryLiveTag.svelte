<script lang="ts">
  import StemTag from "$lib/components/tags/StemTag.svelte";
  import LiveDot from "$lib/components/live-dot/LiveDot.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
</script>

<div class="history-live-tag">
  <StemTag>
    <LiveDot />
    <p class="bold uppercase no-wrap">{m.text_history_live_now()}</p>
  </StemTag>
</div>

<style>
  .history-live-tag {
    --color-background-stem-tag: var(--color-background-cover-tag);
    --shadow-stem-tag: var(--shadow-cover-tag);
    --color-foreground-stem-tag: var(--green-300);

    :global(.trakt-tag) {
      gap: var(--gap-xs);
    }

    :global(p) {
      letter-spacing: 0.08em;
    }
  }
</style>
