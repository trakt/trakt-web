import { describe, expect, it } from 'vitest';
import { toSliderDirection } from './toSliderDirection.ts';

describe('util: toSliderDirection', () => {
  it('should open down when the menu fits below the bar', () => {
    expect(
      toSliderDirection({ height: 300, roomAbove: 600, roomBelow: 320 }),
    ).toBe('down');
  });

  it('should open up when the menu only fits above the bar', () => {
    expect(
      toSliderDirection({ height: 300, roomAbove: 600, roomBelow: 120 }),
    ).toBe('up');
  });

  it('should stay down when the menu fits on neither side', () => {
    expect(
      toSliderDirection({ height: 700, roomAbove: 600, roomBelow: 120 }),
    ).toBe('down');
  });

  it('should open down when the menu exactly fills the room below', () => {
    expect(
      toSliderDirection({ height: 320, roomAbove: 600, roomBelow: 320 }),
    ).toBe('down');
  });
});
