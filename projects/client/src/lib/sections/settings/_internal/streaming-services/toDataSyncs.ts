import type { DataSync } from '$lib/requests/models/DataSync.ts';
import { dedupe } from '$lib/utils/array/dedupe.ts';

type DataSyncsPage = {
  entries: ReadonlyArray<DataSync>;
};

export function toDataSyncs(
  pages: ReadonlyArray<DataSyncsPage> | Nil,
): DataSync[] {
  return dedupe(
    (sync) => sync.key,
    (pages ?? []).flatMap((page) => page.entries),
  );
}
