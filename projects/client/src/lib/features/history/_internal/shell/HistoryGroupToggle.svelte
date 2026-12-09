<script lang="ts">
  import Switch from "$lib/components/toggles/Switch.svelte";
  import * as m from "$lib/features/i18n/messages.ts";

  const {
    isGrouped,
    onChange,
    isShort = false,
  }: {
    isGrouped: boolean;
    onChange: (isGrouped: boolean) => void;
    isShort?: boolean;
  } = $props();

  const id = $props.id();
</script>

<div class="trakt-history-group-toggle">
  <label class="bold no-wrap" for={id}>
    {isShort ? m.label_history_group_short() : m.label_history_group_episodes()}
  </label>
  <Switch
    {id}
    size="compact"
    checked={isGrouped}
    label={m.label_history_group_episodes_switch()}
    onclick={() => onChange(!isGrouped)}
  />
</div>

<style>
  .trakt-history-group-toggle {
    --color-switch-track-on: var(--purple-500);
    --color-switch-track-off: var(--color-history-switch-track-off);
    --shadow-switch-track-on: none;

    box-sizing: border-box;
    height: var(--ni-36);
    padding-inline-end: var(--ni-10);

    display: inline-flex;
    align-items: center;

    border-radius: var(--border-radius-pill);
    background-color: var(--color-history-pill-background);

    label {
      cursor: pointer;

      align-self: stretch;
      display: flex;
      align-items: center;
      padding-inline: var(--ni-14) var(--ni-10);

      font-size: calc(13 * var(--ni-1));
      font-weight: 700;
      color: var(--color-text-secondary);
    }
  }
</style>
