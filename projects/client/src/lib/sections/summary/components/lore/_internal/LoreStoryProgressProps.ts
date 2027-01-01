export type LoreStoryProgressProps = {
  segments: ReadonlyArray<{ key: string; isPartStart?: boolean }>;
  position: number;
  timer?: {
    seconds: number;
    isRunning: boolean;
    onEnd: () => void;
  };
};
