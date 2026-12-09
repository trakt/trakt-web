<script lang="ts">
  import Drawer from "$lib/components/drawer/Drawer.svelte";
  import { fade } from "svelte/transition";
  import StageSheet from "./StageSheet.svelte";
  import type { StageDrawerProps } from "./StageDrawerProps.ts";
  import { useIsStageSheet } from "./useIsStageSheet.ts";

  const {
    children,
    hero,
    heading,
    fadeIn = false,
    pinned,
    chip,
    controls,
    scrollResetKey,
    stageVariant,
    onOpened,
    ...rest
  }: StageDrawerProps = $props();

  const isStageSheet = useIsStageSheet();

  let isOpen = $state(false);

  const markOpen = () => {
    isOpen = true;
    onOpened?.();
  };
</script>

{#snippet content()}
  {#if !fadeIn}
    {@render children()}
  {:else if isOpen || $isStageSheet}
    <div transition:fade={{ duration: 150 }}>
      {@render children()}
    </div>
  {/if}
{/snippet}

{#if $isStageSheet}
  <StageSheet
    onClose={rest.onClose}
    onDismiss={rest.onDismiss}
    title={rest.title}
    count={rest.count}
    badge={rest.badge}
    actions={rest.actions}
    footer={rest.footer}
    metaInfo={rest.metaInfo}
    variant={stageVariant ?? rest.variant}
    {pinned}
    {chip}
    {controls}
    {scrollResetKey}
    {hero}
    {heading}
    onOpened={markOpen}
    children={content}
  />
{:else}
  <Drawer {...rest} onOpened={markOpen} children={content} />
{/if}
