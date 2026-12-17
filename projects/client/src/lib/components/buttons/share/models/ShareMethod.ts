import type { ShareApp } from './ShareApp.ts';

type ShareImageAction = 'image' | 'save-image' | 'open-image';

export type ShareMethod =
  | ShareApp
  | 'copy-link'
  | `${ShareImageAction}-${'feed' | 'story'}`;
