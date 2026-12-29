import type { WatchWithTitleProps } from './WatchWithTitleProps.ts';

export type WatchWithHeroProps = WatchWithTitleProps & {
  label: string;
  people: ReadonlyArray<{ id: number; name: string }>;
};
