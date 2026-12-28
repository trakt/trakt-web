<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import * as m from "$lib/features/i18n/messages.ts";

  const { message, onretry }: { message: string; onretry: () => void } =
    $props();
</script>

<div class="trakt-people-load-failure">
  <p class="secondary">{message}</p>
  <Button
    label={m.button_text_cast_crew_retry()}
    onclick={onretry}
    size="small"
    style="outline"
    color="purple"
    text="none"
  >
    {m.button_text_cast_crew_retry()}
  </Button>
</div>

<style>
  .trakt-people-load-failure {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--gap-s);

    height: 100%;
  }
</style>
