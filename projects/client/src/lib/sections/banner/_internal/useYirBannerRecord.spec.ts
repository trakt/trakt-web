import { safeLocalStorage } from '$lib/utils/storage/safeStorage.ts';
import { firstValueFrom } from 'rxjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useYirBannerRecord } from './useYirBannerRecord.ts';

describe('useYirBannerRecord', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('should remember the first moment and share it across callers', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(1_000);
    useYirBannerRecord('yir-2026').mark('splashSeenAt');

    vi.setSystemTime(2_000);
    const other = useYirBannerRecord('yir-2026');
    other.mark('splashSeenAt');

    expect(await firstValueFrom(other.record)).toEqual({
      splashSeenAt: 1_000,
    });
    expect(safeLocalStorage.getItem('trakt-yir-banners')).toContain('1000');
  });
});
