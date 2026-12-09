import { describe, expect, it } from 'vitest';
import { toOpenStackColumns } from './toOpenStackColumns.ts';

const play = (key: string) => ({ key, type: 'play' as const });
const stack = (key: string) => ({ key, type: 'stack' as const });

describe('util: toOpenStackColumns', () => {
  it('should give an open stack its own column in the grid', () => {
    const columns = toOpenStackColumns({
      cells: [play('a'), stack('s')],
      openKeys: new Set(['s']),
      columns: 4,
      leadingCells: 0,
    });

    expect(columns.get('s')).toBe(2);
  });

  it('should start in the first column when the stack leads the day', () => {
    const columns = toOpenStackColumns({
      cells: [stack('s')],
      openKeys: new Set(['s']),
      columns: 4,
      leadingCells: 0,
    });

    expect(columns.get('s')).toBe(1);
  });

  it('should count the live card as a cell before the stack', () => {
    const columns = toOpenStackColumns({
      cells: [stack('s')],
      openKeys: new Set(['s']),
      columns: 3,
      leadingCells: 1,
    });

    expect(columns.get('s')).toBe(2);
  });

  it('should wrap to the next row after the last column', () => {
    const columns = toOpenStackColumns({
      cells: [play('a'), play('b'), play('c'), play('d'), stack('s')],
      openKeys: new Set(['s']),
      columns: 4,
      leadingCells: 0,
    });

    expect(columns.get('s')).toBe(1);
  });

  it('should restart the row after an open stack', () => {
    const columns = toOpenStackColumns({
      cells: [play('a'), stack('s1'), play('b'), stack('s2')],
      openKeys: new Set(['s1', 's2']),
      columns: 4,
      leadingCells: 0,
    });

    expect(columns.get('s1')).toBe(2);
    expect(columns.get('s2')).toBe(2);
  });

  it('should count closed stacks as one cell and leave them out', () => {
    const columns = toOpenStackColumns({
      cells: [stack('s1'), stack('s2')],
      openKeys: new Set(['s2']),
      columns: 4,
      leadingCells: 0,
    });

    expect(columns.has('s1')).toBe(false);
    expect(columns.get('s2')).toBe(2);
  });
});
