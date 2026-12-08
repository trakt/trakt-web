import { BehaviorSubject } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FilterKey } from '$lib/features/filters/models/Filter.ts';
import { filterScopeStore } from '$lib/features/filters/filterScopeStore.ts';
import { appendGlobalParameters } from './appendGlobalParameters.ts';
import type { ParameterType } from './_internal/createParameterContext.ts';
import { parameterContextAccessors } from './_internal/parameterContextAccessors.ts';
import { parameterSetterContextAccessors } from './_internal/parameterSetterContextAccessors.ts';

let pageUrl = new URL('https://app.trakt.tv/profile/userA');
let urlSubject = new BehaviorSubject(pageUrl);

vi.mock('$app/state', () => ({
  page: {
    get params() {
      return {};
    },
    get url() {
      return pageUrl;
    },
  },
}));

const mockSvelteContextStore = new Map<symbol, unknown>();

vi.mock('$lib/utils/context/defineContext.ts', () => ({
  defineContext: <T>() => {
    const key = Symbol('context');
    const find = () => mockSvelteContextStore.get(key) as T | undefined;
    const set = (value: T) => {
      mockSvelteContextStore.set(key, value);
      return value;
    };

    return {
      get: find,
      set,
      find,
      provide: (create: () => T) => set(find() ?? create()),
    };
  },
}));

/**
 * Mimics a navigation: moves jsdom's location and publishes the new URL on the
 * shared context subject, the way GlobalParameterProvider does.
 */
function navigate(pathname: string) {
  globalThis.window.history.pushState({}, '', pathname);
  pageUrl = new URL(pathname, globalThis.window.location.href);
  urlSubject.next(pageUrl);
}

function makeAnchor(href: string): HTMLAnchorElement {
  const anchor = document.createElement('a');
  anchor.setAttribute('href', href);
  document.body.appendChild(anchor);
  return anchor;
}

/**
 * Seeds the live parameter context so useParameters().search emits the given
 * filters, mimicking filters currently applied to the page.
 */
function seedLiveParams(params: Record<string, ParameterType> = {}) {
  parameterContextAccessors.set({
    parameters: new BehaviorSubject(new Map(Object.entries(params))),
    url: urlSubject,
  });
}

describe('appendGlobalParameters', () => {
  beforeEach(() => {
    mockSvelteContextStore.clear();
    globalThis.window.history.pushState({}, '', '/profile/userA');
    pageUrl = new URL('/profile/userA', globalThis.window.location.href);
    urlSubject = new BehaviorSubject(pageUrl);
    seedLiveParams();
    // Default to global scope; local-scope tests opt in explicitly.
    filterScopeStore.next(null);
  });

  afterEach(() => {
    document.body.replaceChildren();
  });

  it('appends global search params to the anchor href', () => {
    const anchor = makeAnchor('/profile/userA');
    appendGlobalParameters(anchor, '/profile/userA');

    expect(new URL(anchor.href).pathname).toBe('/profile/userA');
    expect(new URL(anchor.href).search).toBe('');
  });

  it('should preserve the plans fragment when appending global parameters', () => {
    navigate('/vip');
    seedLiveParams({ [FilterKey.Genres]: 'action' });
    const anchor = makeAnchor('#vip-plans');
    const action = appendGlobalParameters(anchor, '#vip-plans');

    const target = new URL(anchor.href);
    expect(target.pathname).toBe('/vip');
    expect(target.hash).toBe('#vip-plans');
    expect(target.searchParams.get(FilterKey.Genres)).toBe('action');

    action.update('/vip/renew?page=2#vip-plans');
    const updatedTarget = new URL(anchor.href);
    expect(updatedTarget.pathname).toBe('/vip/renew');
    expect(updatedTarget.hash).toBe('#vip-plans');
    expect(updatedTarget.searchParams.get('page')).toBe('2');
    expect(updatedTarget.searchParams.get(FilterKey.Genres)).toBe('action');
    action.destroy();
  });

  it('preserves non-whitelisted params from the original href', () => {
    const anchor = makeAnchor('/profile/userA?page=2');
    appendGlobalParameters(anchor, '/profile/userA?page=2');

    expect(new URL(anchor.href).searchParams.get('page')).toBe('2');
  });

  it('does not bake the pathname after navigation, update() uses new href', () => {
    const anchor = makeAnchor('?mode=movie');
    const action = appendGlobalParameters(anchor, '?mode=movie');

    expect(new URL(anchor.href).pathname).toBe('/profile/userA');

    navigate('/profile/userB');
    action.update('?mode=movie');

    expect(new URL(anchor.href).pathname).toBe('/profile/userB');
  });

  it('updates originalHref when update() receives a new href', () => {
    const anchor = makeAnchor('/profile/userA');
    const action = appendGlobalParameters(anchor, '/profile/userA');

    action.update('/profile/userB');

    expect(new URL(anchor.href).pathname).toBe('/profile/userB');
  });

  it('keeps the old originalHref when update() receives nullish', () => {
    const anchor = makeAnchor('/profile/userA');
    const action = appendGlobalParameters(anchor, '/profile/userA');

    action.update(undefined);

    expect(new URL(anchor.href).pathname).toBe('/profile/userA');
  });

  it('skips external links', () => {
    const anchor = makeAnchor('https://example.com/page');
    appendGlobalParameters(anchor, 'https://example.com/page');

    expect(new URL(anchor.href).origin).toBe('https://example.com');
    expect(new URL(anchor.href).pathname).toBe('/page');
  });

  describe('local filter scope', () => {
    it('applies the frozen snapshot to outbound (different-path) links', () => {
      filterScopeStore.next({ [FilterKey.Genres]: 'action' });

      const anchor = makeAnchor('/movies/heretic');
      appendGlobalParameters(anchor, '/movies/heretic');

      expect(new URL(anchor.href).searchParams.get(FilterKey.Genres)).toBe(
        'action',
      );
    });

    it('drops live filter edits from outbound links in favour of the snapshot', () => {
      seedLiveParams({ [FilterKey.Genres]: 'comedy' });
      filterScopeStore.next({ [FilterKey.Genres]: 'action' });

      const anchor = makeAnchor('/movies/heretic');
      appendGlobalParameters(anchor, '/movies/heretic');

      expect(new URL(anchor.href).searchParams.get(FilterKey.Genres)).toBe(
        'action',
      );
    });

    it('preserves live filter edits on same-path links (toggles/sort)', () => {
      seedLiveParams({ [FilterKey.Genres]: 'comedy' });
      filterScopeStore.next({ [FilterKey.Genres]: 'action' });

      const anchor = makeAnchor('/profile/userA');
      appendGlobalParameters(anchor, '/profile/userA');

      // Same path => the snapshot must NOT override the user's live edit.
      expect(new URL(anchor.href).searchParams.get(FilterKey.Genres)).toBe(
        'comedy',
      );
    });
  });

  it('passes live filters through unchanged under global scope', () => {
    seedLiveParams({ [FilterKey.Genres]: 'comedy' });

    const anchor = makeAnchor('/movies/heretic');
    appendGlobalParameters(anchor, '/movies/heretic');

    expect(new URL(anchor.href).searchParams.get(FilterKey.Genres)).toBe(
      'comedy',
    );
  });

  it('picks up local sort params applied after mount (same-path mode toggle)', () => {
    parameterSetterContextAccessors.set(new BehaviorSubject('mode'));

    const anchor = makeAnchor('?mode=movie');
    appendGlobalParameters(anchor, '?mode=movie');

    navigate('/profile/userA?sort_by=rank&sort_how=asc');

    const params = new URL(anchor.href).searchParams;
    expect(params.get('sort_by')).toBe('rank');
    expect(params.get('sort_how')).toBe('asc');
    expect(params.get('mode')).toBe('movie');
  });

  it('does not rewrite the href when the computed value is unchanged', () => {
    const anchor = makeAnchor('/profile/userA?page=2');
    const action = appendGlobalParameters(anchor, '/profile/userA?page=2');
    const setHref = vi.spyOn(HTMLAnchorElement.prototype, 'href', 'set');

    action.update('/profile/userA?page=2');
    urlSubject.next(pageUrl);

    expect(setHref).not.toHaveBeenCalled();
    setHref.mockRestore();
    action.destroy();
  });

  it('unsubscribes from the RxJS stream on destroy', () => {
    const anchor = makeAnchor('/profile/userA');
    const action = appendGlobalParameters(anchor, '/profile/userA');

    const hrefAfterMount = anchor.href;
    action.destroy();

    navigate('/profile/userB');

    expect(anchor.href).toBe(hrefAfterMount);
  });
});
