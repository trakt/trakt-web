import { createDrawerStore } from '$lib/utils/store/createDrawerStore.ts';
import type { ReportParams } from '../models/ReportParams.ts';

export const reportDialogStore = createDrawerStore<ReportParams>();
