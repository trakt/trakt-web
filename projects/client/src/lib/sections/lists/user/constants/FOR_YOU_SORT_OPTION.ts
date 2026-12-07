import * as m from '$lib/features/i18n/messages.ts';
import type { Sorting } from '../models/Sorting.ts';

export const FOR_YOU_SORT_OPTION: Sorting = {
  value: 'for_you',
  text: m.button_text_sort_for_you,
  label: m.button_label_sort_for_you,
  description: m.button_description_sort_for_you,
};
