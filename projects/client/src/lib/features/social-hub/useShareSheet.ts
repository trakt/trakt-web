import { shareSheetStore } from './_internal/shareSheetStore.ts';

export function useShareSheet() {
  return { open: shareSheetStore.open };
}
