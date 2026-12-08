import type { Snippet } from 'svelte';
import type { SwipeDirection } from './SwipeDirection.ts';

export type SwipeCardProps = {
  poster: string;
  alt: string;
  dx: number;
  leaving: SwipeDirection | null;
  isDragging: boolean;
  isFlipped: boolean;
  isHinting: boolean;
  leftStamp: string;
  rightStamp: string;
  hintLabel?: string;
  badge?: Snippet;
  back: Snippet;
};
