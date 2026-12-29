import type { SendableTitle } from './SendableTitle.ts';

export type TitlePostersProps = {
  titles: ReadonlyArray<SendableTitle>;
  columns: number;
  isLoading: boolean;
  busyKey: string | null;
  toLabel: (title: SendableTitle) => string;
  onPick: (title: SendableTitle) => void;
};
