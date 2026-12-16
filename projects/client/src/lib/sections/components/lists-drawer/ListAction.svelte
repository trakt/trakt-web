<script lang="ts">
  import ActionButton from "$lib/components/buttons/ActionButton.svelte";
  import Button from "$lib/components/buttons/Button.svelte";
  import DropdownItem from "$lib/components/dropdown/DropdownItem.svelte";
  import ListIcon from "$lib/components/icons/mobile/ListIcon.svelte";
  import * as m from "$lib/features/i18n/messages";
  import type { ListTarget } from "$lib/models/ListTarget";
  import { useListedOnIds } from "$lib/stores/useListedOnIds";
  import { fromRune } from "$lib/utils/store/fromRune.svelte";
  import { getInlineListsHost } from "./getInlineListsHost.ts";

  type ListActionProps = {
    size?: "normal" | "small";
    style?: "normal" | "action" | "dropdown-item";
    variant?: "primary" | "secondary";
    title: string;
    target: ListTarget;
    onClick: () => void;
    disabled?: boolean;
  };

  const {
    size,
    style = "normal",
    variant = "secondary",
    title,
    target,
    onClick,
    disabled,
  }: ListActionProps = $props();

  const target$ = fromRune(() => target);
  const { isLoading } = useListedOnIds({ target$ });

  const isDisabled = $derived(disabled || $isLoading);

  const inlineListsHost = getInlineListsHost();

  const onAsk = $derived(() => {
    if (inlineListsHost?.open({ title, target })) {
      return;
    }

    onClick();
  });
</script>

{#if style === "normal"}
  <Button
    style="flat"
    color="purple"
    {size}
    {variant}
    label={m.dropdown_label_add_remove_from_lists({ title })}
    disabled={isDisabled}
    onclick={onClick}
  >
    {m.button_text_manage_lists()}

    {#snippet icon()}
      <ListIcon />
    {/snippet}
  </Button>
{/if}

{#if style === "action"}
  <ActionButton
    label={m.dropdown_label_add_remove_from_lists({ title })}
    onclick={onClick}
    style="ghost"
    disabled={isDisabled}
  >
    <ListIcon />
  </ActionButton>
{/if}

{#if style === "dropdown-item"}
  <DropdownItem
    onclick={onAsk}
    label={m.dropdown_label_add_remove_from_lists({ title })}
    disabled={isDisabled}
  >
    {`${inlineListsHost ? m.button_text_manage() : m.button_text_manage_lists()}…`}
    {#snippet icon()}
      <ListIcon />
    {/snippet}
  </DropdownItem>
{/if}
