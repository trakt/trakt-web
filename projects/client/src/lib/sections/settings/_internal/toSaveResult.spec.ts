import * as m from '$lib/features/i18n/messages.ts';
import { describe, expect, it } from 'vitest';
import { toSaveResult } from './toSaveResult.ts';

const refusedMessage = 'Not a valid address';

describe('util: toSaveResult', () => {
  it('should not report an error when the save succeeds', async () => {
    const result = await toSaveResult({
      save: async () => true,
      refusedMessage,
    });

    expect(result).toBeUndefined();
  });

  it('should report the field message when the save is refused', async () => {
    const result = await toSaveResult({
      save: async () => false,
      refusedMessage,
    });

    expect(result).toEqual({ error: refusedMessage });
  });

  it('should report a generic message when the connection drops', async () => {
    const result = await toSaveResult({
      save: () => Promise.reject(new TypeError('Failed to fetch')),
      refusedMessage,
    });

    expect(result).toEqual({ error: m.error_text_failed_update() });
  });
});
