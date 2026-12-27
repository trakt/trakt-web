<script lang="ts">
  import { page } from "$app/state";
  import Button from "$lib/components/buttons/Button.svelte";
  import { languageTag } from "$lib/features/i18n";
  import { m } from "$lib/features/i18n/messages";
  import { InvalidateAction } from "$lib/requests/models/InvalidateAction";
  import { useInvalidator } from "$lib/stores/useInvalidator";
  import { toHumanLongDate } from "$lib/utils/formatting/date/toHumanLongDate";
  import { time } from "$lib/utils/timing/time";
  import { take, timer } from "rxjs";
  import ManageFailureSnackbar from "./ManageFailureSnackbar.svelte";
  import { useManageSubscription } from "./useManageSubscription";
  import { useVip } from "./useVip";
  import { isPaymentFailed } from "./utils/isPaymentFailed";
  import { parseVipParams } from "./utils/parseVipParams";

  const RECHECKS = 6;

  const { subscription } = useVip();
  const { manage, failure, dismissFailure, isFetching } =
    useManageSubscription();
  const { invalidateAll } = useInvalidator();

  let hasFinishedChecking = $state(false);

  const params = $derived(parseVipParams(page.url));
  const isCardUpdated = $derived(params.checkout === "card-updated");
  const isVisible = $derived(
    isPaymentFailed({
      subscription: $subscription,
      now: new Date(),
      isReported: isCardUpdated || params.source === "payment-failed",
    }),
  );
  const isCharging = $derived(isCardUpdated && !hasFinishedChecking);

  const recheck = () =>
    invalidateAll([
      InvalidateAction.Vip.Updated,
      InvalidateAction.User.Settings,
    ]);

  $effect(() => {
    if (!isVisible || !isCharging) return;

    const rechecks = timer(time.seconds(5), time.seconds(10))
      .pipe(take(RECHECKS))
      .subscribe({
        next: recheck,
        complete: () => (hasFinishedChecking = true),
      });
    return () => rechecks.unsubscribe();
  });
</script>

{#if isVisible && $subscription?.expiresAt}
  <div class="trakt-payment-failed-card" role="status">
    <div class="payment-copy">
      {#if isCharging}
        <h2>{m.header_vip_card_updated()}</h2>
        <p>{m.text_vip_card_updated()}</p>
      {:else}
        <h2>{m.header_vip_payment_failed()}</h2>
        <p>
          {m.text_vip_payment_failed({
            date: toHumanLongDate($subscription.expiresAt, languageTag()),
          })}
        </p>
      {/if}
    </div>

    <div class="payment-action">
      {#if isCharging}
        <Button
          size="small"
          color="purple"
          variant="primary"
          style="outline"
          label={m.button_label_vip_check_again()}
          onclick={recheck}
        >
          {m.button_text_vip_check_again()}
        </Button>
      {:else}
        <Button
          size="small"
          color="purple"
          variant="primary"
          style="outline"
          label={m.button_label_vip_update_card()}
          onclick={manage}
          disabled={$isFetching}
        >
          {m.button_text_vip_update_card()}
        </Button>
      {/if}
    </div>
  </div>
{/if}

<ManageFailureSnackbar failure={$failure} onDismiss={dismissFailure} />

<style lang="scss">
  @use "$style/scss/mixins/index" as *;

  .trakt-payment-failed-card {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: var(--gap-l);

    width: 100%;
    max-width: var(--ni-768);

    @include vip-glow-card;

    border: var(--ni-1) solid var(--color-vip-border-accent);
    border-radius: var(--border-radius-xxl);

    padding: var(--ni-24);
    box-sizing: border-box;

    @include for-tablet-sm-and-below {
      padding: var(--ni-18);
    }
  }

  .payment-copy {
    flex: 1 1 var(--ni-280);

    display: flex;
    flex-direction: column;
    gap: var(--gap-xs);

    h2 {
      font-size: var(--ni-20);
    }

    p {
      font-size: var(--ni-14);
      color: var(--color-text-secondary);
    }
  }

  .payment-action {
    display: flex;
  }
</style>
