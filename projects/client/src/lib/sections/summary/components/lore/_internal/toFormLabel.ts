import * as m from '$lib/features/i18n/messages.ts';
import type { LoreV2Chapter } from '$lib/requests/models/LoreV2.ts';

const FORM_LABELS = {
  notes: null,
  compare: m.text_lore_form_compare,
  timeline: m.text_lore_form_timeline,
  readings: m.text_lore_form_readings,
} satisfies Record<LoreV2Chapter['form'], (() => string) | null>;

export function toFormLabel(form: LoreV2Chapter['form']) {
  return FORM_LABELS[form]?.() ?? null;
}
