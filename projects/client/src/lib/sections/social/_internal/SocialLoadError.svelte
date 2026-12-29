<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import * as m from "$lib/features/i18n/messages.ts";

  const {
    title,
    description,
    onRetry,
  }: { title: string; description: string; onRetry: () => void } = $props();
</script>

<div class="trakt-social-load-error" role="alert">
  <h3>{title}</h3>
  <p class="secondary">{description}</p>
  <Button
    label={m.button_label_retry()}
    color="purple"
    style="outline"
    size="small"
    onclick={onRetry}
  >
    {m.button_text_retry()}
  </Button>
</div>

<style>
  .trakt-social-load-error {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--gap-s);
    flex: 1;

    padding-block: var(--ni-48);
    text-align: center;
  }
</style>
