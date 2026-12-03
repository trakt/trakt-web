import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { trackTopSafeArea } from './trackTopSafeArea.ts';

const CLASS_NAME = 'has-top-safe-area';

describe('action: trackTopSafeArea', () => {
  let inset: string;

  beforeEach(() => {
    inset = '0px';
    vi.spyOn(globalThis, 'getComputedStyle').mockImplementation(
      () => ({ paddingTop: inset }) as CSSStyleDeclaration,
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
    document.body.className = '';
  });

  it('should not add the class without a top safe area', () => {
    const action = trackTopSafeArea(document.body, CLASS_NAME);

    expect(document.body.classList.contains(CLASS_NAME)).toBe(false);
    action.destroy();
  });

  it('should add the class when the top safe area is above zero', () => {
    inset = '24px';
    const action = trackTopSafeArea(document.body, CLASS_NAME);

    expect(document.body.classList.contains(CLASS_NAME)).toBe(true);
    action.destroy();
  });

  it('should follow the safe area when the window resizes', () => {
    const action = trackTopSafeArea(document.body, CLASS_NAME);

    inset = '24px';
    globalThis.dispatchEvent(new Event('resize'));
    expect(document.body.classList.contains(CLASS_NAME)).toBe(true);

    inset = '0px';
    globalThis.dispatchEvent(new Event('resize'));
    expect(document.body.classList.contains(CLASS_NAME)).toBe(false);
    action.destroy();
  });

  it('should remove the class and stop listening when destroyed', () => {
    inset = '24px';
    const action = trackTopSafeArea(document.body, CLASS_NAME);
    action.destroy();

    globalThis.dispatchEvent(new Event('resize'));
    expect(document.body.classList.contains(CLASS_NAME)).toBe(false);
  });

  it('should leave no probe element behind', () => {
    const action = trackTopSafeArea(document.body, CLASS_NAME);

    expect(document.body.children).toHaveLength(0);
    action.destroy();
  });
});
