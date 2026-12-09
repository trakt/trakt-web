<script lang="ts">
  import Drawer from "$lib/components/drawer/Drawer.svelte";
  import DropdownGroup from "$lib/components/dropdown/DropdownGroup.svelte";
  import MarkAsWatchedOptions from "../MarkAsWatchedOptions.svelte";
  import type { MarkAsWatchedStoreProps } from "../useMarkAsWatched";
  import { toMarkAsWatchedMetaInfo } from "./toMarkAsWatchedMetaInfo";

  const {
    onClose,
    title,
    onWatched,
    elevated = false,
    ...target
  }: {
    onClose: () => void;
    title: string;
    onWatched?: () => void;
    elevated?: boolean;
  } & MarkAsWatchedStoreProps = $props();

  const metaInfo = $derived(toMarkAsWatchedMetaInfo(target));
</script>

<Drawer {onClose} {title} {metaInfo} {elevated}>
  <DropdownGroup>
    <MarkAsWatchedOptions
      {...target}
      {title}
      {onWatched}
      {elevated}
      onDone={onClose}
    />
  </DropdownGroup>
</Drawer>
