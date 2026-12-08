import { defineContext } from '$lib/utils/context/defineContext.ts';
import type { NavigationHistoryContext } from './createNavigationHistoryContext.ts';

export const navigationHistoryContextAccessors =
  defineContext<NavigationHistoryContext>();
