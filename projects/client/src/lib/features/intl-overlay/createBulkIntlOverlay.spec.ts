import { renderStore, setAuthorization } from '$test/beds/store/renderStore.ts';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createBulkIntlOverlay } from './createBulkIntlOverlay.ts';

const locale = vi.hoisted(() => ({ current: 'en' }));

vi.mock('$lib/features/i18n/index.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof import('$lib/features/i18n/index.ts')>()),
  languageTag: () => locale.current,
  getLanguageAndRegion: () => ({ language: locale.current, region: 'FR' }),
}));

describe('createBulkIntlOverlay', () => {
  beforeEach(() => setAuthorization(true));

  it.each(['en', 'fr'])(
    'should have a loading state as soon as it is read in %s',
    async (language) => {
      locale.current = language;
      const { intlLoading$ } = await renderStore(() =>
        createBulkIntlOverlay({ getTargets: () => [] }),
      );

      const states: boolean[] = [];
      intlLoading$
        .subscribe((isLoading) => states.push(isLoading))
        .unsubscribe();

      expect(states).toEqual([false]);
    },
  );
});
