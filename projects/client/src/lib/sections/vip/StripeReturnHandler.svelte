<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent";
  import { useTrack } from "$lib/features/analytics/useTrack";
  import { onMount } from "svelte";
  import type { CheckoutState } from "./_internal/models/CheckoutState";
  import { parseVipParams } from "./_internal/utils/parseVipParams";
  import { returnFromCheckout } from "./_internal/utils/returnFromCheckout";
  import { toConnectReturnUrl } from "./_internal/utils/toConnectReturnUrl";
  import { toVipFailureCode } from "./_internal/utils/toVipFailureCode";
  import { useVip } from "./_internal/useVip";

  // FIXME: should not be a Svelte component, but a route handler
  const { confirmCheckout } = useVip();
  const { track: trackConfirmed } = useTrack(AnalyticsEvent.VipConfirmed);
  const { track: trackConfirmFailed } = useTrack(
    AnalyticsEvent.VipConfirmFailed,
  );
  const { track: trackCanceled } = useTrack(AnalyticsEvent.VipCheckoutCanceled);

  // Stripe appends ?session_id=... when returning from a checkout or payment
  // update. Reconcile it in-app (bridge VIP + finalize migration) so the flow
  // never routes through OG, then strip the param from the URL.
  onMount(() => {
    const sessionId = page.url.searchParams.get("session_id");
    const { plan, source, flow, checkout, from } = parseVipParams(page.url);
    // Payment method updates also return with a session_id but carry no plan,
    // so only checkout returns count as funnel steps.
    const tracking = plan ? { plan, source, flow } : null;

    if (!sessionId && checkout !== "canceled") {
      return;
    }

    const cleanUrl = (state?: CheckoutState) => {
      const url = new URL(page.url);
      url.searchParams.delete("session_id");
      url.searchParams.delete("checkout");
      url.searchParams.delete("plan");
      if (state) url.searchParams.set("checkout", state);
      goto(url, { replaceState: true, keepFocus: true, noScroll: true });
    };

    if (!sessionId) {
      if (tracking) trackCanceled(tracking);
      cleanUrl();
      return;
    }

    confirmCheckout(sessionId).then(
      () => {
        if (tracking) trackConfirmed(tracking);
        const isReturning =
          source === "yir-email" || toConnectReturnUrl(from) !== null;
        if (tracking && from && isReturning) {
          returnFromCheckout(from);
          return;
        }
        cleanUrl(tracking ? "confirmed" : "card-updated");
      },
      (error) => {
        if (!tracking) return;
        trackConfirmFailed({ ...tracking, error: toVipFailureCode(error) });
      },
    );
  });
</script>
