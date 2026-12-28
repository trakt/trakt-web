<script lang="ts">
  import Switch from "$lib/components/toggles/Switch.svelte";
  import { handledFailures } from "$lib/features/query/handledFailures.ts";

  type SettingSwitchProps = {
    label: string;
    checked: boolean;
    disabled?: boolean;
    onToggle: (checked: boolean) => Promise<boolean>;
  };

  const { label, checked, disabled, onToggle }: SettingSwitchProps = $props();

  async function toggle({ currentTarget: input }: MouseEvent) {
    if (!(input instanceof HTMLInputElement)) return;

    const savedValue = checked;
    let hasSaved = false;

    try {
      hasSaved = await onToggle(!savedValue);
    } catch (error) {
      if (!handledFailures.has(error)) throw error;
    } finally {
      if (!hasSaved) input.checked = savedValue;
    }
  }
</script>

<Switch {label} {checked} {disabled} onclick={toggle} />
