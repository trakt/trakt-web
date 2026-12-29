<script lang="ts">
  import PopupMenu from "$lib/components/buttons/popup/PopupMenu.svelte";
  import DropdownItem from "$lib/components/dropdown/DropdownItem.svelte";
  import GearIcon from "$lib/components/icons/GearIcon.svelte";
  import RenameIcon from "$lib/components/icons/RenameIcon.svelte";
  import SkullIcon from "$lib/components/icons/SkullIcon.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent";
  import { useTrack } from "$lib/features/analytics/useTrack";
  import { m } from "$lib/features/i18n/messages";
  import { type VipSubscription } from "$lib/requests/models/VipSubscription";
  import { UrlBuilder } from "$lib/utils/url/UrlBuilder";
  import CrownIcon from "./icons/CrownIcon.svelte";
  import ManageFailureSnackbar from "./ManageFailureSnackbar.svelte";
  import { useManageSubscription } from "./useManageSubscription";
  import { isStripeGateway } from "./utils/isStripeGateway";

  const { subscription }: { subscription: VipSubscription | Nil } = $props();

  const { manage, failure, dismissFailure, isFetching } =
    useManageSubscription();
  const { track } = useTrack(AnalyticsEvent.VipManage);

  const isStripe = $derived(isStripeGateway(subscription?.gateway));
</script>

<PopupMenu
  label={m.button_text_manage_subscription()}
  mode="standalone"
  size="small"
  title={m.button_text_manage_subscription()}
  disabled={!subscription}
>
  {#snippet icon()}
    <GearIcon />
  {/snippet}
  {#snippet items()}
    {#if subscription?.renewsAt && isStripe}
      <DropdownItem
        disabled={$isFetching}
        onclick={manage}
        label={m.button_label_manage_vip()}
      >
        {m.button_text_manage_vip()}
        {#snippet icon()}
          <RenameIcon />
        {/snippet}
      </DropdownItem>
    {:else if subscription?.renewsAt && subscription?.manageUrl}
      <DropdownItem
        href={subscription.manageUrl}
        target="_blank"
        onclick={() => track()}
        label={m.button_label_manage_vip()}
      >
        {m.button_text_manage_vip()}
        {#snippet icon()}
          <RenameIcon />
        {/snippet}
      </DropdownItem>
    {/if}
    {#if subscription?.renewsAt}
      <DropdownItem
        href={UrlBuilder.vipCancel()}
        color="red"
        label={m.button_label_cancel_vip()}
      >
        {m.button_text_cancel_vip()}
        {#snippet icon()}
          <SkullIcon />
        {/snippet}
      </DropdownItem>
    {:else}
      <DropdownItem
        href={UrlBuilder.renewVip()}
        label={m.button_label_renew_vip()}
      >
        {m.button_text_renew_vip()}
        {#snippet icon()}
          <CrownIcon />
        {/snippet}
      </DropdownItem>
    {/if}
  {/snippet}
</PopupMenu>

<ManageFailureSnackbar failure={$failure} onDismiss={dismissFailure} />
