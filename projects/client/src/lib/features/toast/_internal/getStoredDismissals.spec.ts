import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  DISMISSAL_STORAGE_KEY,
  SHOW_BINGE_WINDOW,
} from '../constants/index.ts';
import type { StoredDismissalsV2 } from '../models/StoredDismissal.ts';
import { getStoredDismissals } from './getStoredDismissals.ts';

describe('getStoredDismissals', () => {
  const now = 1_700_000_000_000;

  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(Date, 'now').mockReturnValue(now);
  });

  it('should return the default structure when nothing is stored', () => {
    expect(getStoredDismissals()).toEqual({
      version: 2,
      items: [],
    });
  });

  it('should return the default structure when JSON is invalid', () => {
    localStorage.setItem(DISMISSAL_STORAGE_KEY, 'not-json');
    expect(getStoredDismissals()).toEqual({
      version: 2,
      items: [],
    });
  });

  it('should return the default structure when the store version is incompatible', () => {
    localStorage.setItem(
      DISMISSAL_STORAGE_KEY,
      JSON.stringify({ version: 999, items: [] }),
    );

    expect(getStoredDismissals()).toEqual({
      version: 2,
      items: [],
    });
  });

  it('should normalize and return v2 stored dismissals', () => {
    const stored: StoredDismissalsV2 = {
      version: 2,
      items: [
        { id: '1', type: 'movie', dismissedAt: now - 1 },
        {
          id: '2',
          type: 'movie',
          dismissedAt: now - SHOW_BINGE_WINDOW - 1,
        },
      ],
    };

    localStorage.setItem(DISMISSAL_STORAGE_KEY, JSON.stringify(stored));

    expect(getStoredDismissals()).toEqual({
      version: 2,
      items: [{ id: '1', type: 'movie', dismissedAt: now - 1 }],
    });
  });

  it('should skip an empty entry', () => {
    localStorage.setItem(
      DISMISSAL_STORAGE_KEY,
      JSON.stringify({ version: 2, items: [null] }),
    );

    expect(getStoredDismissals()).toEqual({ version: 2, items: [] });
  });

  it('should ignore a v1 dismissal', () => {
    localStorage.setItem(
      DISMISSAL_STORAGE_KEY,
      JSON.stringify({ id: 1, type: 'movie', dismissedAt: now - 1 }),
    );

    expect(getStoredDismissals()).toEqual({
      version: 2,
      items: [],
    });
  });
});
