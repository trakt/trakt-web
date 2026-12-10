import { navigating } from '$app/state';
import { render } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { STORED_FILTERS_KEY } from './useStoredFilters.ts';
import FilterScopeSetter from './FilterScopeSetter.svelte';
import {
  acquireFilterScope,
  filterScopeStore,
  releaseFilterScope,
} from './filterScopeStore.ts';

const children = createRawSnippet(() => ({ render: () => '<span></span>' }));

const renderIsolated = () =>
  render(FilterScopeSetter, { props: { filterScope: 'isolated', children } });

const navigateFrom = (href: string | null) => {
  Object.assign(navigating, {
    from: href ? { url: new URL(href, 'http://localhost') } : null,
  });
};

describe('FilterScopeSetter', () => {
  describe('when isolated', () => {
    const acquired: symbol[] = [];

    beforeEach(() => {
      localStorage.clear();
      globalThis.window.history.replaceState(
        {},
        '',
        '/lists/smart/edit/list?imdb_ratings=7-10',
      );
    });

    afterEach(() => {
      acquired.splice(0).forEach(releaseFilterScope);
      navigateFrom(null);
      globalThis.window.history.replaceState({}, '', '/');
    });

    it('should fall back to the saved default filters on a fresh load', () => {
      localStorage.setItem(
        STORED_FILTERS_KEY,
        JSON.stringify({ genres: 'action' }),
      );

      renderIsolated();

      expect(filterScopeStore.value).toEqual({ genres: 'action' });
    });

    it('should carry the scope of the page it was opened from', () => {
      acquired.push(acquireFilterScope({ genres: 'action' }));

      renderIsolated();

      expect(filterScopeStore.value).toEqual({ genres: 'action' });
    });

    it('should carry the scope of a page that was already released', () => {
      releaseFilterScope(acquireFilterScope({ genres: 'comedy' }));

      renderIsolated();

      expect(filterScopeStore.value).toEqual({ genres: 'comedy' });
    });

    it('should carry the url filters of a global page it was opened from', () => {
      acquired.push(acquireFilterScope(null));
      navigateFrom('/discover?genres=drama');

      renderIsolated();

      expect(filterScopeStore.value).toEqual({ genres: 'drama' });
    });
  });
});
