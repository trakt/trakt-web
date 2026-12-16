import { safeLocalStorage } from '$lib/utils/storage/safeStorage.ts';
import { BehaviorSubject, map } from 'rxjs';
import { z } from 'zod';
import {
  type YirBannerRecord,
  YirBannerRecordSchema,
} from './YirBannerRecord.ts';

const STORAGE_KEY = 'trakt-yir-banners';

const YirBannerRecordsSchema = z.record(z.string(), YirBannerRecordSchema);
type YirBannerRecords = z.infer<typeof YirBannerRecordsSchema>;

function readRecords(): YirBannerRecords {
  try {
    const parsed = YirBannerRecordsSchema.safeParse(
      JSON.parse(safeLocalStorage.getItem(STORAGE_KEY) ?? '{}'),
    );
    return parsed.success ? parsed.data : {};
  } catch {
    return {};
  }
}

let records: BehaviorSubject<YirBannerRecords> | undefined;

function loadRecords() {
  records ??= new BehaviorSubject(readRecords());
  return records;
}

export function useYirBannerRecord(id: string) {
  const store = loadRecords();

  const mark = (field: keyof YirBannerRecord) => {
    const current = store.value;
    const entry = current[id];
    const next = {
      ...current,
      [id]: { ...entry, [field]: entry?.[field] ?? Date.now() },
    };

    safeLocalStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    store.next(next);
  };

  return {
    record: store.pipe(map(($records) => $records[id])),
    mark,
  };
}
