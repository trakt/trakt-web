import type { ExportGateContext } from './ExportGateContext.ts';
import { exportGateContextAccessors } from './exportGateContextAccessors.ts';

export function createExportGateContext(context: ExportGateContext) {
  exportGateContextAccessors.set(context);
}
