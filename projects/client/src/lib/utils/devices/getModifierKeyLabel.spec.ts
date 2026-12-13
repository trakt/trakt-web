import { describe, expect, it } from 'vitest';
import { getModifierKeyLabel } from './getModifierKeyLabel.ts';

describe('util: getModifierKeyLabel', () => {
  it('should return the command symbol on Apple platforms', () => {
    expect(getModifierKeyLabel('MacIntel')).toBe('⌘');
  });

  it('should return Ctrl on other or unknown platforms', () => {
    expect(getModifierKeyLabel('Win32')).toBe('Ctrl');
    expect(getModifierKeyLabel(undefined)).toBe('Ctrl');
  });
});
