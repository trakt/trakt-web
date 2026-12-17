import type { ShareApp } from './ShareApp.ts';

export type ShareMethod =
  | ShareApp
  | 'copy-link'
  | 'image'
  | 'save-image'
  | 'open-image';
