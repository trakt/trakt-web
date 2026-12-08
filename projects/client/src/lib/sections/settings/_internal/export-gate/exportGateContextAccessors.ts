import { defineContext } from '$lib/utils/context/defineContext.ts';
import type { ExportGateContext } from './ExportGateContext.ts';

export const exportGateContextAccessors = defineContext<ExportGateContext>();
