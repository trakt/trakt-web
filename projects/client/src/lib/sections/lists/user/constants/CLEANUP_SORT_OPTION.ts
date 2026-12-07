import * as m from '$lib/features/i18n/messages.ts';
import type { Sorting } from '../models/Sorting.ts';

export const CLEANUP_SORT_OPTION: Sorting = {
  value: 'cleanup',
  text: m.button_text_sort_cleanup,
  label: m.button_label_sort_cleanup,
  description: m.button_description_sort_cleanup,
};
