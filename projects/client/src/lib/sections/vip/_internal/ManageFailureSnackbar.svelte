<script lang="ts">
  import Snackbar from "$lib/components/snackbar/Snackbar.svelte";
  import { useUser } from "$lib/features/auth/stores/useUser";
  import { m } from "$lib/features/i18n/messages";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import type { ManageFailure } from "./models/ManageFailure";

  const {
    failure,
    onDismiss,
  }: { failure: ManageFailure | Nil; onDismiss: () => void } = $props();

  const { user } = useUser();

  const copy = $derived(
    failure === "missing"
      ? {
          title: m.text_vip_subscription_missing_title(),
          message: m.text_vip_subscription_missing_message(),
        }
      : {
          title: m.text_vip_manage_failed_title(),
          message: m.text_vip_subscription_failed_message(),
        },
  );
</script>

<Snackbar
  open={failure != null}
  {onDismiss}
  title={copy.title}
  message={copy.message}
  href={UrlBuilder.og.support($user?.slug)}
  variant="error"
/>
