<script lang="ts">
  import type { YirShareActiveActionsProps } from "./YirShareActiveActionsProps";
  import YirShareFileActions from "./YirShareFileActions.svelte";
  import YirShareLinkActions from "./YirShareLinkActions.svelte";

  const { format, src, file, title, pageUrl }: YirShareActiveActionsProps =
    $props();
</script>

{#if format === "link"}
  <YirShareLinkActions url={pageUrl} {title} />
{:else if file}
  <YirShareFileActions {file} {title} {format} {src} />
{/if}
