import type { SmartListsOption } from './models/SmartListsOption.ts';

type PickSmartListsOptionProps = {
  chosen: SmartListsOption | null;
  hasLists: boolean;
};

export function pickSmartListsOption({
  chosen,
  hasLists,
}: PickSmartListsOptionProps): SmartListsOption {
  if (chosen) return chosen;

  return hasLists ? 'yours' : 'official';
}
