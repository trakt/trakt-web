import { searchContextAccessors } from './searchContextAccessors.ts';

export function getSearchContext() {
  return searchContextAccessors.get();
}
