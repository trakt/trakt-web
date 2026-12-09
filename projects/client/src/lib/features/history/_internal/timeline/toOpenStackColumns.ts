type StackCell = {
  key: string;
  type: 'play' | 'stack';
};

type ToOpenStackColumnsParams = {
  cells: ReadonlyArray<StackCell>;
  openKeys: ReadonlySet<string>;
  columns: number;
  leadingCells: number;
};

export function toOpenStackColumns({
  cells,
  openKeys,
  columns,
  leadingCells,
}: ToOpenStackColumnsParams): ReadonlyMap<string, number> {
  const result = new Map<string, number>();

  cells.reduce((cursor, cell) => {
    const column = cursor % columns;
    const isOpenStack = cell.type === 'stack' && openKeys.has(cell.key);
    if (!isOpenStack) return cursor + 1;

    result.set(cell.key, column + 1);
    return 0;
  }, leadingCells);

  return result;
}
