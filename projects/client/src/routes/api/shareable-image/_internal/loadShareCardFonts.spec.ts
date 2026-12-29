import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loadFallbackShareFonts } from './loadFallbackShareFonts.ts';
import { loadShareCardFonts } from './loadShareCardFonts.ts';
import { loadShareFonts } from './loadShareFonts.ts';

vi.mock('./loadShareFonts.ts');
vi.mock('./loadFallbackShareFonts.ts');

const FONTS = [{ name: 'Main' }] as never;
const FALLBACK = [{ name: 'Fallback' }] as never;

describe('loadShareCardFonts', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(loadFallbackShareFonts).mockResolvedValue(FALLBACK);
  });

  it('should use the share fonts when they load', async () => {
    vi.mocked(loadShareFonts).mockResolvedValue(FONTS);

    expect(await loadShareCardFonts({} as never)).toBe(FONTS);
    expect(loadFallbackShareFonts).not.toHaveBeenCalled();
  });

  it('should fall back when they do not', async () => {
    vi.mocked(loadShareFonts).mockResolvedValue(null as never);

    expect(await loadShareCardFonts({} as never)).toBe(FALLBACK);
  });

  it('should render without fonts when both fail', async () => {
    vi.mocked(loadShareFonts).mockResolvedValue(null as never);
    vi.mocked(loadFallbackShareFonts).mockRejectedValue(new Error('offline'));

    expect(await loadShareCardFonts({} as never)).toEqual([]);
  });
});
