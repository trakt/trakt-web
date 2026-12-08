<script lang="ts">
  import ArrowDownToLineIcon from "$lib/components/icons/ArrowDownToLineIcon.svelte";
  import ExternalLinkIcon from "$lib/components/icons/ExternalLinkIcon.svelte";
  import ShareIconExperiment from "$lib/features/experiment/ShareIconExperiment.svelte";
  import { useShare } from "$lib/components/buttons/share/useShare";
  import { useActionToast } from "$lib/features/action-toast/useActionToast";
  import { AnalyticsEvent } from "$lib/features/analytics/events/AnalyticsEvent";
  import { useTrack } from "$lib/features/analytics/useTrack";
  import * as m from "$lib/features/i18n/messages";
  import { resolveSlurm } from "$lib/features/webview/resolveSlurm";
  import { downloadFile } from "$lib/utils/file/downloadFile";
  import { canShareImageFile } from "./canShareImageFile";
  import { shareImageFile } from "./shareImageFile";
  import YirShareAction from "./YirShareAction.svelte";
  import type { YirShareFileActionsProps } from "./YirShareFileActionsProps";

  const { file, title, format, src }: YirShareFileActionsProps = $props();

  const { track } = useTrack(AnalyticsEvent.Share);
  const { trackShare } = useShare({
    id: "yir",
    get type() {
      return format;
    },
  });
  const { notify } = useActionToast();
  const canShare = $derived(canShareImageFile(file));
  const isWebview = Boolean(resolveSlurm());

  const share = () =>
    shareImageFile({ file, title })
      .then((isShared) => isShared && trackShare())
      .catch(() =>
        notify({ message: m.yir_2026_share_failed(), variant: "error" }),
      );

  const download = () => {
    downloadFile(file, file.name);
    track({ source: "yir", type: `${format}-download` });
  };

  const open = () => track({ source: "yir", type: `${format}-open` });
</script>

{#if canShare}
  <YirShareAction
    label={m.button_text_share()}
    variant="primary"
    onclick={share}
  >
    {#snippet icon()}
      <ShareIconExperiment />
    {/snippet}
  </YirShareAction>
{/if}

{#if isWebview && !canShare}
  <YirShareAction
    label={m.yir_2026_share_open_image()}
    variant="primary"
    href={src}
    onclick={open}
  >
    {#snippet icon()}
      <ExternalLinkIcon />
    {/snippet}
  </YirShareAction>
{:else if !isWebview}
  <YirShareAction
    label={m.yir_2026_share_download()}
    variant={canShare ? "secondary" : "primary"}
    onclick={download}
  >
    {#snippet icon()}
      <ArrowDownToLineIcon />
    {/snippet}
  </YirShareAction>
{/if}
