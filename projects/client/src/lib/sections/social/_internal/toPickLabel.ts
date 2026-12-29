import * as m from '$lib/features/i18n/messages.ts';
import type { SendableTitle } from './SendableTitle.ts';

export function toPickLabel(
  { title }: Pick<SendableTitle, 'title'>,
  name: string | null,
): string {
  return name == null
    ? m.button_label_send_title({ title })
    : m.button_label_send_title_to({ title, name });
}
