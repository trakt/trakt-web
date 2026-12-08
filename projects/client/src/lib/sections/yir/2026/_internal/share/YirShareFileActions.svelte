<script lang="ts">
  import ArrowDownToLineIcon from "$lib/components/icons/ArrowDownToLineIcon.svelte";
  import ShareIcon from "$lib/components/icons/ShareIcon.svelte";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent";
  import { useTrack } from "$lib/features/analytics/useTrack";
  import * as m from "$lib/features/i18n/messages";
  import { downloadFile } from "$lib/utils/file/downloadFile";
  import { canShareImageFile } from "./canShareImageFile";
  import { shareImageFile } from "./shareImageFile";
  import YirShareAction from "./YirShareAction.svelte";
  import type { YirShareFileActionsProps } from "./YirShareFileActionsProps";

  const { file, title, format }: YirShareFileActionsProps = $props();

  const { track } = useTrack(AnalyticsEvent.Share);
  const canShare = $derived(canShareImageFile(file));

  const share = async () => {
    const isShared = await shareImageFile({ file, title });
    if (isShared) track({ source: "yir", type: format });
  };

  const download = () => {
    downloadFile(file, file.name);
    track({ source: "yir", type: `${format}-download` });
  };
</script>

{#if canShare}
  <YirShareAction
    label={m.button_text_share()}
    variant="primary"
    onclick={share}
  >
    {#snippet icon()}
      <ShareIcon />
    {/snippet}
  </YirShareAction>
{/if}

<YirShareAction
  label={m.yir_2026_share_download()}
  variant={canShare ? "secondary" : "primary"}
  onclick={download}
>
  {#snippet icon()}
    <ArrowDownToLineIcon />
  {/snippet}
</YirShareAction>
