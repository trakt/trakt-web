import type { HistoryShareData } from '$lib/features/share/models/HistoryShareData.ts';
import type { HistoryShareToggles } from '$lib/features/share/models/HistoryShareToggles.ts';

const HISTORY_SHARE_IMAGE_PATH = '/api/shareable-image/history';

type FetchHistorySharePngProps = {
  data: HistoryShareData;
  toggles: HistoryShareToggles;
};

export async function fetchHistorySharePng({
  data,
  toggles,
}: FetchHistorySharePngProps): Promise<Blob> {
  const response = await fetch(HISTORY_SHARE_IMAGE_PATH, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ data, toggles }),
  });

  if (!response.ok) {
    throw new Error(`Share image failed: ${response.status}`);
  }

  return response.blob();
}
