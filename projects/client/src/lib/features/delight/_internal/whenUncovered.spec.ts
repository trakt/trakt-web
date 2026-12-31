import { afterEach, describe, expect, it, vi } from 'vitest';
import { whenUncovered } from './whenUncovered.ts';

const openDrawer = () => {
  const drawer = document.createElement('div');
  drawer.className = 'trakt-drawer';
  document.body.append(drawer);
  return drawer;
};

describe('util: whenUncovered', () => {
  afterEach(() => document.body.replaceChildren());

  it('should run right away when nothing is open', () => {
    const callback = vi.fn();
    whenUncovered(callback);
    expect(callback).toHaveBeenCalledOnce();
  });

  it('should wait until the last drawer closes', async () => {
    const callback = vi.fn();
    const [below, above] = [openDrawer(), openDrawer()];
    whenUncovered(callback);

    above.remove();
    await Promise.resolve();
    expect(callback).not.toHaveBeenCalled();

    below.remove();
    await Promise.resolve();
    expect(callback).toHaveBeenCalledOnce();
  });

  it('should not run once it is cancelled', async () => {
    const callback = vi.fn();
    const drawer = openDrawer();
    whenUncovered(callback)();

    drawer.remove();
    await Promise.resolve();
    expect(callback).not.toHaveBeenCalled();
  });
});
