import type { RecapBar } from './toRecapBars.ts';

export type RecapPlayerProgressProps = {
  bars: ReadonlyArray<RecapBar>;
  position: number;
  timer: { seconds: number; isRunning: boolean; onEnd: () => void };
};
