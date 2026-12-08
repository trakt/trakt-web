import type { ExportGateContext } from './ExportGateContext.ts';
import { exportGateContextAccessors } from './exportGateContextAccessors.ts';

export function useExportGate(): ExportGateContext {
  return exportGateContextAccessors.get();
}
