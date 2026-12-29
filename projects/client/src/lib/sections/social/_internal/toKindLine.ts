import * as m from '$lib/features/i18n/messages.ts';
import type { ShareTargetView } from './ShareTargetView.ts';

export function toKindLine({
  kind,
  tag,
  subtitle,
}: Pick<ShareTargetView, 'kind' | 'tag' | 'subtitle'>): string {
  if (subtitle == null) return tag;

  return kind === 'season' || kind === 'episode'
    ? subtitle
    : m.text_share_kind_line({ kind: tag, year: subtitle });
}
