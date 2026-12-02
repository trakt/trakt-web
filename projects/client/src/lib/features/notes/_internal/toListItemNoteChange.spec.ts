import { describe, expect, it } from 'vitest';
import { toListItemNoteChange } from './toListItemNoteChange.ts';

describe('util: toListItemNoteChange', () => {
  it('should be an add when there was no note', () => {
    expect(toListItemNoteChange({ previous: null, next: 'Watch first' })).toBe(
      'add',
    );
  });

  it('should be a delete when the new note is blank', () => {
    expect(toListItemNoteChange({ previous: 'Watch first', next: '  ' })).toBe(
      'delete',
    );
  });

  it('should be an edit when both notes have text', () => {
    expect(
      toListItemNoteChange({ previous: 'Watch first', next: 'Watch last' }),
    ).toBe('edit');
  });

  it('should be nothing when both notes are blank', () => {
    expect(toListItemNoteChange({ previous: '', next: '' })).toBeNull();
  });
});
