import { describe, expect, it } from 'vitest';
import { toFanLayout } from './toFanLayout.ts';

const WIDE = { width: 240, room: 700 };

describe('toFanLayout', () => {
  describe('closed', () => {
    const poses = toFanLayout({
      count: 8,
      active: 7,
      isOpen: false,
      isSpread: false,
      ...WIDE,
    });

    it('should keep the active face on top', () => {
      expect(poses.at(7)).toEqual({
        x: 0,
        scale: 1,
        rotate: 0,
        z: 50,
        isSeen: true,
      });
    });

    it('should let the four nearest faces peek out', () => {
      expect(poses.filter((pose) => pose.isSeen)).toHaveLength(5);
      expect(poses.slice(3, 7).every((pose) => pose.isSeen)).toBe(true);
    });

    it('should tuck the rest away', () => {
      expect(poses.slice(0, 3).every((pose) => !pose.isSeen)).toBe(true);
    });
  });

  describe('open on a wide screen', () => {
    const poses = toFanLayout({
      count: 9,
      active: 4,
      isOpen: true,
      isSpread: false,
      ...WIDE,
    });

    it('should show three faces on each side', () => {
      expect(poses.filter((pose) => pose.isSeen)).toHaveLength(7);
    });

    it('should fan older faces to one side and newer to the other', () => {
      expect(poses.at(3)?.x).toBeLessThan(0);
      expect(poses.at(5)?.x).toBeGreaterThan(0);
    });

    it('should tuck faces past the third behind it', () => {
      expect(poses.at(8)).toMatchObject({ x: poses.at(7)?.x, isSeen: false });
    });
  });

  describe('open with little room', () => {
    it('should show fewer neighbours', () => {
      const poses = toFanLayout({
        count: 9,
        active: 4,
        isOpen: true,
        isSpread: false,
        width: 240,
        room: 500,
      });
      expect(poses.filter((pose) => pose.isSeen)).toHaveLength(5);
    });

    it('should let one face peek in from each edge on a phone', () => {
      const poses = toFanLayout({
        count: 9,
        active: 4,
        isOpen: true,
        isSpread: false,
        width: 292,
        room: 180,
      });
      expect(poses.filter((pose) => pose.isSeen)).toHaveLength(3);
      expect(poses.at(5)?.x).toBe(0.92);
    });
  });
});
