import { describe, expect, it } from 'vitest';
import { hexToUnitRgb } from './hexToUnitRgb.ts';

const FALLBACK = [0.1, 0.2, 0.3] as const;

describe('util: hexToUnitRgb', () => {
  it('should read a six digit colour', () => {
    expect(hexToUnitRgb('#ff8000', FALLBACK)).toEqual([1, 128 / 255, 0]);
  });

  it('should read a three digit colour and ignore alpha', () => {
    expect(hexToUnitRgb('#f00', FALLBACK)).toEqual([1, 0, 0]);
    expect(hexToUnitRgb('#00ff0080', FALLBACK)).toEqual([0, 1, 0]);
  });

  it('should fall back when the colour is missing or malformed', () => {
    expect(hexToUnitRgb(null, FALLBACK)).toEqual(FALLBACK);
    expect(hexToUnitRgb('green', FALLBACK)).toEqual(FALLBACK);
    expect(hexToUnitRgb('#12345', FALLBACK)).toEqual(FALLBACK);
  });
});
