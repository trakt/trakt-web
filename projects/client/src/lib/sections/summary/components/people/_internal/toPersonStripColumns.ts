import type { PersonStripColumn } from './models/PersonStripColumn.ts';

type ToPersonStripColumnsProps = {
  /** Titles the viewer has watched; 0 when signed out. */
  watched: number;
  knownFor: number;
  awards: number;
};

/**
 * Which strip columns have something to say, in order. A column with no data
 * is left out and the rest re-flow.
 */
export function toPersonStripColumns({
  watched,
  knownFor,
  awards,
}: ToPersonStripColumnsProps): PersonStripColumn[] {
  const columns: ReadonlyArray<[PersonStripColumn, number]> = [
    ['history', watched],
    ['known-for', knownFor],
    ['awards', awards],
  ];

  return columns.filter(([, count]) => count > 0).map(([column]) => column);
}
