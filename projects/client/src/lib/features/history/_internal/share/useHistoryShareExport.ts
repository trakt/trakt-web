import { browser } from '$app/environment';
import { useActionToast } from '$lib/features/action-toast/useActionToast.ts';
import { AnalyticsEvent } from '$lib/features/analytics/events/AnalyticsEvent.ts';
import { useTrack } from '$lib/features/analytics/useTrack.ts';
import * as m from '$lib/features/i18n/messages.ts';
import type { HistoryShareData } from '$lib/features/share/models/HistoryShareData.ts';
import type { HistoryShareToggles } from '$lib/features/share/models/HistoryShareToggles.ts';
import type { HistoryEntry } from '$lib/sections/lists/stores/models/HistoryEntry.ts';
import { toShareUrl } from '$lib/utils/url/toShareUrl.ts';
import { fetchHistorySharePng } from './fetchHistorySharePng.ts';
import { toHistoryShareFileName } from './toHistoryShareFileName.ts';
import { toHistoryShareLink } from './toHistoryShareLink.ts';

type UseHistoryShareExportProps = {
  entry: HistoryEntry;
  shareCode: () => string | Nil;
};

type ExportCardProps = {
  data: HistoryShareData;
  toggles: HistoryShareToggles;
};

const IGNORED_SHARE_ERRORS: ReadonlySet<string> = new Set([
  'AbortError',
  'InvalidStateError',
]);

function toPngFile(blob: Blob, name: string) {
  return new File([blob], name, { type: 'image/png' });
}

function triggerDownload(file: File) {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  link.click();
  URL.revokeObjectURL(url);
}

export function canShareImageFiles(): boolean {
  if (!browser || !navigator.canShare) return false;

  return navigator.canShare({ files: [toPngFile(new Blob(), 'card.png')] });
}

export function useHistoryShareExport({
  entry,
  shareCode,
}: UseHistoryShareExportProps) {
  const { track } = useTrack(AnalyticsEvent.HistoryShareExport);
  const { notify } = useActionToast();

  const type = entry.type;
  const fileName = toHistoryShareFileName(entry);
  const link = () =>
    toShareUrl({
      url: new URL(
        toHistoryShareLink(entry),
        window.location.origin,
      ).toString(),
      shareCode: shareCode(),
    });

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link());
      notify({ message: m.text_share_link_copied() });
      track({ method: 'copy', type });
    } catch {
      notify({ message: m.text_share_link_copy_failed(), variant: 'error' });
    }
  };

  const withImage = async (
    props: ExportCardProps,
    action: (file: File) => Promise<void> | void,
  ) => {
    try {
      await action(toPngFile(await fetchHistorySharePng(props), fileName));
    } catch (error) {
      if (error instanceof Error && IGNORED_SHARE_ERRORS.has(error.name)) {
        return;
      }

      notify({ message: m.text_history_share_failed(), variant: 'error' });
    }
  };

  const saveImage = (props: ExportCardProps) =>
    withImage(props, (file) => {
      triggerDownload(file);
      track({ method: 'save', type });
    });

  const shareImage = (props: ExportCardProps) =>
    withImage(props, async (file) => {
      await navigator.share({
        files: [file],
        title: props.data.title,
        url: link(),
      });
      track({ method: 'share', type });
    });

  return { copyLink, saveImage, shareImage };
}
