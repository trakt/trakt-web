import type { toLoreProgress } from './toLoreProgress.ts';

export type MovieLoreProgressProps = {
  progress: ReturnType<typeof toLoreProgress>;
  title: string;
  isLoading?: boolean;
};
