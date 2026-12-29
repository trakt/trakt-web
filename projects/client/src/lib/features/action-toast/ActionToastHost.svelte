<script lang="ts">
  import Snackbar from "$lib/components/snackbar/Snackbar.svelte";
  import { m } from "$lib/features/i18n/messages.ts";
  import WatchlistPrompt from "$lib/sections/toast/WatchlistPrompt.svelte";
  import { actionToastStore } from "./_internal/actionToastStore.ts";
  import { ACTION_TOAST_DURATION } from "./constants/index.ts";
  import type { ActionToast } from "./models/ActionToast.ts";

  const toasts = $derived($actionToastStore ? [$actionToastStore] : []);

  const dismiss = () => actionToastStore.dismiss();

  const toSnackbarAction = ({ action }: ActionToast) => {
    if (!action) {
      return undefined;
    }

    return {
      text: action.text,
      label: action.label,
      style: "outline" as const,
      onAction: async () => {
        // Dismiss first: the handler may queue a follow-up toast.
        actionToastStore.dismiss();

        try {
          await action.onAction();
        } catch {
          actionToastStore.notify({
            message: m.action_toast_action_failed(),
            variant: "error",
          });
        }
      },
    };
  };
</script>

{#each toasts as toast (toast.id)}
  {#if toast.watchlisted}
    <Snackbar
      open
      onDismiss={dismiss}
      dismissible={false}
      --width-snackbar="var(--ni-380)"
      --layer-top="var(--layer-dialog)"
    >
      <WatchlistPrompt
        media={toast.watchlisted}
        message={toast.message}
        action={toSnackbarAction(toast)}
        durationMs={toast.durationMs}
        onClose={dismiss}
      />
    </Snackbar>
  {:else}
    <Snackbar
      open
      onDismiss={dismiss}
      message={toast.message}
      action={toSnackbarAction(toast)}
      variant={toast.variant}
      dismissDurationMs={toast.durationMs ?? ACTION_TOAST_DURATION}
    />
  {/if}
{/each}
