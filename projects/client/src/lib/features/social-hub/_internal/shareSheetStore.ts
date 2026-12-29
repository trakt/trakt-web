import { createDrawerStore } from '$lib/utils/store/createDrawerStore.ts';
import type { ShareSheetProps } from '../models/ShareSheetProps.ts';

export const shareSheetStore = createDrawerStore<ShareSheetProps>();
