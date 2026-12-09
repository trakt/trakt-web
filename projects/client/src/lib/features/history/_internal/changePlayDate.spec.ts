import { HistoryNotesMappedMock } from '$mocks/data/users/mapped/HistoryNotesMappedMock.ts';
import { describe, expect, it, vi } from 'vitest';
import { changePlayDate } from './changePlayDate.ts';

const note = HistoryNotesMappedMock.at(0);
const watchedAt = new Date('2025-11-21T20:00:00.000Z');

type DepsOutcome = {
  add?: boolean;
  remove?: boolean;
  move?: boolean;
  hasNewPlay?: boolean;
};

function createDeps(outcome: DepsOutcome = {}) {
  const { add = true, remove = true, move = true, hasNewPlay = true } = outcome;
  const calls: string[] = [];

  return {
    calls,
    deps: {
      addPlay: vi.fn(async () => {
        calls.push('add');
        return add;
      }),
      removePlay: vi.fn(async () => {
        calls.push('remove');
        return remove;
      }),
      findPlayId: vi.fn(async () => {
        calls.push('find');
        return hasNewPlay ? 555 : undefined;
      }),
      moveNote: vi.fn(async () => {
        calls.push('move');
        return move;
      }),
    },
  };
}

describe('util: changePlayDate', () => {
  it('should add the new play, remove the old one, then move the note', async () => {
    const { calls, deps } = createDeps();

    const result = await changePlayDate({
      historyId: 9001,
      watchedAt,
      note,
      deps,
    });

    expect(result).toBe('changed');
    expect(calls).toEqual(['add', 'remove', 'find', 'move']);
    expect(deps.removePlay).toHaveBeenCalledWith(9001);
    expect(deps.moveNote).toHaveBeenCalledWith({ note, historyId: 555 });
  });

  it('should skip the note steps when the play has no note', async () => {
    const { calls, deps } = createDeps();

    const result = await changePlayDate({
      historyId: 9001,
      watchedAt,
      note: null,
      deps,
    });

    expect(result).toBe('changed');
    expect(calls).toEqual(['add', 'remove']);
  });

  it('should keep the old play when adding the new one fails', async () => {
    const { calls, deps } = createDeps({ add: false });

    const result = await changePlayDate({
      historyId: 9001,
      watchedAt,
      note,
      deps,
    });

    expect(result).toBe('failed');
    expect(calls).toEqual(['add']);
  });

  it('should report a failure when the old play cannot be removed', async () => {
    const { calls, deps } = createDeps({ remove: false });

    const result = await changePlayDate({
      historyId: 9001,
      watchedAt,
      note,
      deps,
    });

    expect(result).toBe('failed');
    expect(calls).toEqual(['add', 'remove']);
  });

  it('should flag a note that could not follow the new play', async () => {
    const missing = createDeps({ hasNewPlay: false });
    const refused = createDeps({ move: false });

    expect(
      await changePlayDate({
        historyId: 1,
        watchedAt,
        note,
        deps: missing.deps,
      }),
    ).toBe('note-not-moved');
    expect(
      await changePlayDate({
        historyId: 1,
        watchedAt,
        note,
        deps: refused.deps,
      }),
    ).toBe('note-not-moved');
  });
});
