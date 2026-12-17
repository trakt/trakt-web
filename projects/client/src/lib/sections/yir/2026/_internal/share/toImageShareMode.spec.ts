import { describe, expect, it } from 'vitest';
import { toImageShareMode } from './toImageShareMode.ts';

describe('util: toImageShareMode', () => {
  it('should share where files can be shared', () => {
    expect(toImageShareMode({ canShareFiles: true, isWebview: true })).toBe(
      'share',
    );
  });

  it('should open the image inside the apps', () => {
    expect(toImageShareMode({ canShareFiles: false, isWebview: true })).toBe(
      'open',
    );
  });

  it('should save the image everywhere else', () => {
    expect(toImageShareMode({ canShareFiles: false, isWebview: false })).toBe(
      'save',
    );
  });
});
