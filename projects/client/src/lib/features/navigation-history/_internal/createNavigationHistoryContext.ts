import { BehaviorSubject } from 'rxjs';
import { navigationHistoryContextAccessors } from './navigationHistoryContextAccessors.ts';

export type NavigationHistoryContext = {
  internalNavigations: BehaviorSubject<number>;
};

export function createNavigationHistoryContext() {
  const ctx = navigationHistoryContextAccessors.provide(() => ({
    internalNavigations: new BehaviorSubject(0),
  }));

  return ctx;
}
