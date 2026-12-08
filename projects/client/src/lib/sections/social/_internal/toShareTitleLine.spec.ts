import { ShareTitlesMappedMock } from '$mocks/data/shares/mapped/ShareTitlesMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toShareTitleLine } from './toShareTitleLine.ts';

const [several, single] = ShareTitlesMappedMock;

describe('toShareTitleLine', () => {
  it('should name every friend that sent a title', () => {
    expect(toShareTitleLine(several!)).toBe(
      'From Harry Du Bois and Kim Kitsuragi',
    );
  });

  it('should name a single friend that sent a title', () => {
    expect(toShareTitleLine(single!)).toBe('From Harry Du Bois');
  });

  it('should have no line without friends', () => {
    expect(toShareTitleLine({ receivedFrom: [] })).toBeNull();
  });
});
