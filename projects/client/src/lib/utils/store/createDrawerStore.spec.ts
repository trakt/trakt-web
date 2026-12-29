import { describe, expect, it, vi } from 'vitest';
import { createDrawerStore } from './createDrawerStore.ts';

describe('store: createDrawerStore', () => {
  it('should start closed, then emit the props until it closes', () => {
    const store = createDrawerStore<{ id: number }>();
    const listener = vi.fn();
    const subscription = store.subscribe(listener);

    store.open({ id: 1 });
    store.close();
    subscription.unsubscribe();

    expect(listener.mock.calls).toEqual([[null], [{ id: 1 }], [null]]);
  });
});
