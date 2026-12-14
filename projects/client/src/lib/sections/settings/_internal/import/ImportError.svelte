<script lang="ts">
  import Button from "$lib/components/buttons/Button.svelte";
  import * as m from "$lib/features/i18n/messages.ts";
  import {
    IMPORT_SOURCE_CONFIGS,
    type ImportSource,
    type ImportSourceConfig,
  } from "$lib/sections/settings/import/ImportTypes.ts";
  import { slide } from "svelte/transition";
  import ImportReport from "./ImportReport.svelte";

  type ImportErrorProps = {
    config: ImportSourceConfig;
    error: string;
    matchingSource?: ImportSource | null;
    onswitch?: (source: ImportSource) => void;
    onreset: () => void;
  };

  const {
    config,
    error,
    matchingSource = null,
    onswitch,
    onreset,
  }: ImportErrorProps = $props();

  const matchingName = $derived(
    matchingSource ? IMPORT_SOURCE_CONFIGS[matchingSource].name : null,
  );
</script>

<div class="trakt-import-error" transition:slide={{ duration: 150, axis: "y" }}>
  {#if matchingName}
    <p class="bold">
      {m.import_wrong_source_title({ source: matchingName })}
    </p>
    <p class="secondary">
      {m.import_wrong_source_description({ source: config.name })}
    </p>
  {:else}
    <p class="secondary">
      {m.import_status_error({ message: error })}
    </p>
  {/if}
  <div class="import-error-actions">
    {#if matchingSource && matchingName}
      <Button
        label={m.button_label_import_as({ source: matchingName })}
        onclick={() => onswitch?.(matchingSource)}
        color="purple"
        size="small"
      >
        {m.button_text_import_as({ source: matchingName })}
      </Button>
    {/if}
    <Button
      label={m.button_label_cancel()}
      onclick={onreset}
      color="default"
      size="small"
    >
      {m.button_text_cancel()}
    </Button>
  </div>
  {#if !matchingSource}
    <ImportReport {config} attachedFiles={[]} />
  {/if}
</div>

<style>
  .trakt-import-error {
    display: flex;
    flex-direction: column;
    gap: var(--gap-s);
  }

  .import-error-actions {
    display: flex;
    align-items: center;
    gap: var(--gap-s);
  }
</style>
