import { HistoryNotesMappedMock } from '$mocks/data/users/mapped/HistoryNotesMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { toHistoryNoteMap } from './toHistoryNoteMap.ts';

describe('util: toHistoryNoteMap', () => {
  it('should key notes by the history play they are attached to', () => {
    const map = toHistoryNoteMap(HistoryNotesMappedMock);

    expect(map.get(9001)?.id).toBe(301);
    expect(map.get(9002)?.id).toBe(302);
    expect(map.get(1)).toBeUndefined();
  });

  it('should map nothing to an empty map', () => {
    expect(toHistoryNoteMap([]).size).toBe(0);
  });
});
