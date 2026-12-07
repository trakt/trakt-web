import { ShareTitlesMappedMock } from '$mocks/data/shares/mapped/ShareTitlesMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toShareTitleLine } from './toShareTitleLine.ts';

const [receivedOnly, , sentOnly, both] = ShareTitlesMappedMock;

describe('toShareTitleLine', () => {
  it('should name the friends that sent a title', () => {
    expect(toShareTitleLine(receivedOnly!)).toBe(
      'From Harry Du Bois and Kim Kitsuragi',
    );
  });

  it('should name the friends a title was sent to', () => {
    expect(toShareTitleLine(sentOnly!)).toBe(
      'To Harry Du Bois and Kim Kitsuragi',
    );
  });

  it('should name both directions of a title', () => {
    expect(toShareTitleLine(both!)).toBe(
      'From Kim Kitsuragi · To Harry Du Bois',
    );
  });

  it('should have no line without friends', () => {
    expect(toShareTitleLine({ receivedFrom: [], sentTo: [] })).toBeNull();
  });
});
