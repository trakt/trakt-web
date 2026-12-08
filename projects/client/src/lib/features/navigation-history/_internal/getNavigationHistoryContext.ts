import { navigationHistoryContextAccessors } from './navigationHistoryContextAccessors.ts';

export function getNavigationHistoryContext() {
  return navigationHistoryContextAccessors.get();
}
