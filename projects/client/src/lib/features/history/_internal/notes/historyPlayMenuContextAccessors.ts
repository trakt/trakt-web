import { defineContext } from '$lib/utils/context/defineContext.ts';
import type { HistoryPlayMenuActions } from './HistoryPlayMenuActions.ts';

export const historyPlayMenuContextAccessors =
  defineContext<HistoryPlayMenuActions>();
