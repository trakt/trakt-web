import { HistoryShareDataSchema } from '$lib/features/share/models/HistoryShareData.ts';
import { HistoryShareTogglesSchema } from '$lib/features/share/models/HistoryShareToggles.ts';
import { z } from 'zod';
import { isShareImageUrl } from './isShareImageUrl.ts';

export const MAX_HISTORY_SHARE_BODY_LENGTH = 16_000;

const HistoryShareBodySchema = z.object({
  data: HistoryShareDataSchema.refine(
    ({ imageUrl, user }) =>
      isShareImageUrl(imageUrl) && isShareImageUrl(user.avatarUrl),
    { message: 'Image host is not allowed' },
  ),
  toggles: HistoryShareTogglesSchema,
});

export type HistoryShareBody = z.infer<typeof HistoryShareBodySchema>;

export function parseHistoryShareBody(raw: string): HistoryShareBody | null {
  if (raw.length > MAX_HISTORY_SHARE_BODY_LENGTH) return null;

  try {
    const parsed = HistoryShareBodySchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
